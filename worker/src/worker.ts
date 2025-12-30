import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { chromium } from 'playwright';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import AWS from 'aws-sdk';

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = parseInt(process.env.REDIS_PORT || '6379');

const connection = new Redis({redisPort, redisHost, maxRetriesPerRequest: null} as any);
const prisma = new PrismaClient();

// Configure AWS S3 if credentials are provided
const s3Bucket = process.env.S3_BUCKET;
let s3: AWS.S3 | null = null;
if (process.env.S3_ACCESS_KEY && process.env.S3_SECRET_KEY && process.env.S3_REGION) {
  AWS.config.update({
    accessKeyId: process.env.S3_ACCESS_KEY,
    secretAccessKey: process.env.S3_SECRET_KEY,
    region: process.env.S3_REGION
  });
  s3 = new AWS.S3();
}

// Function to render HTML to PDF using Playwright
async function renderPdfFromHtml(html: string, outPath: string) {
  const browser = await chromium.launch({ headless: process.env.PLAYWRIGHT_HEADLESS !== 'false' });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.pdf({ path: outPath, format: 'A4', printBackground: true });
  await browser.close();
}

// Create a worker to process PDF generation jobs
const worker = new Worker(
  'pdf-generation',
  async job => {
    if (job.name === 'generate-pdf') {
      const { cvId } = job.data;
      console.log('Worker processing pdf for cvId=', cvId);
      const cv = await prisma.cV.findUnique({ where: { id: cvId } });
      if (!cv) throw new Error('CV not found');
      
      // Simple HTML rendering from CV data -> in real app use templates
      const html = `<html><body><h1>${cv.title}</h1><pre>${JSON.stringify(cv.data, null, 2)}</pre></body></html>`;
      const outDir = path.join(process.cwd(), 'tmp');
      if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
      const filename = `cv-${cvId}.pdf`;
      const outPath = path.join(outDir, filename);

      await renderPdfFromHtml(html, outPath);

      // upload to S3 if configured
      let url: string | null = null;
      if (s3) {
        const fileStream = fs.createReadStream(outPath);
        const upload = await s3.upload({ Bucket: s3Bucket!, Key: `pdfs/${filename}`, Body: fileStream }).promise();
        url = upload.Location;
      } else {
        url = `file://${outPath}`;
      }

      // save pdfUrl to db
      await prisma.cV.update({ where: { id: cvId }, data: { pdfUrl: url } });

      console.log('PDF generated and saved for', cvId, url);
    }
  },
  { connection } as any
);

// Event listeners for logging
worker.on('completed', job => console.log(`Job ${job.id} completed`));
worker.on('failed', (job, err) => console.error(`Job ${job?.id} failed:`, err));