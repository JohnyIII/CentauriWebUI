import type { NextApiRequest, NextApiResponse } from 'next';
// Replace the ESM import with CommonJS require for formidable
const formidable = require('formidable');
import fetch from 'node-fetch';
import fs from 'fs';
import FormData from 'form-data';

export const config = {
  api: {
    bodyParser: false,
  },
};

const PRINTER_IP = process.env.PRINTER_IP || '192.168.0.209';

function isAllowedPrinterIP(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }

  return /^(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})$/.test(value);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const form = new formidable.IncomingForm();
  form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      res.status(500).json({ error: 'Form parse error', details: err });
      return;
    }
    const formData = new FormData();
    for (const key in fields) {
      formData.append(key, Array.isArray(fields[key]) ? fields[key][0] : fields[key]);
    }
    if (files.File) {
      const file = Array.isArray(files.File) ? files.File[0] : files.File;
      const filename = file.originalFilename || 'upload.gcode';
      formData.append('File', fs.createReadStream(file.filepath), filename);
    }
    try {
      const targetPrinterIP = isAllowedPrinterIP(req.headers['x-printer-ip'])
        ? req.headers['x-printer-ip']
        : PRINTER_IP;
      const printerUrl = `http://${targetPrinterIP}:3030/uploadFile/upload`;
      const response = await fetch(printerUrl, {
        method: 'POST',
        body: formData,
        headers: formData.getHeaders(),
      });
      const data = await response.text();
      res.status(response.status).send(data);
    } catch (error) {
      res.status(500).json({ error: 'Proxy upload failed', details: error });
    }
  });
} 
