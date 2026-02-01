import express from 'express';
import dotenv from 'dotenv';
import multer from 'multer';
import fs from 'fs';

import { GoogleGenerativeAI } from '@google/genai';

dotenv.config();

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL,
  generationConfig: {
    temperature: 0.7,
    topP: 0.9,
    topK: 40,
  },
});

app.post('/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body;
    const result = await model.generateContent(prompt);
    res.json({ result: result.response.text() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
  try {
    const imageData = fs.readFileSync(req.file.path).toString('base64');
    const prompt = req.body.prompt || 'Describe this image';

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: imageData,
          mimeType: req.file.mimetype,
        },
      },
    ]);

    fs.unlinkSync(req.file.path);
    res.json({ result: result.response.text() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
  try {
    const fileData = fs.readFileSync(req.file.path).toString('base64');

    const result = await model.generateContent([
      'Analyze this document',
      {
        inlineData: {
          data: fileData,
          mimeType: req.file.mimetype,
        },
      },
    ]);

    fs.unlinkSync(req.file.path);
    res.json({ result: result.response.text() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
  try {
    const audioData = fs.readFileSync(req.file.path).toString('base64');

    const result = await model.generateContent([
      'Transcribe this audio',
      {
        inlineData: {
          data: audioData,
          mimeType: req.file.mimetype,
        },
      },
    ]);

    fs.unlinkSync(req.file.path);
    res.json({ result: result.response.text() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
