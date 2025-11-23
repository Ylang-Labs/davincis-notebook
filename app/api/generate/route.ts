import { GoogleGenAI, type Part } from '@google/genai';
import { NextResponse } from 'next/server';

const MODEL_NAME = 'gemini-3-pro-image-preview';

const BASE_PROMPT = `You are illustrating a page from Leonardo da Vinci's inventor notebook. Render a sepia-toned ink drawing on weathered parchment, with graphite sketches, margin notes, and light coffee stains. Use crosshatching and diagram arrows. Avoid modern aesthetics; keep it hand-drawn and Renaissance-engineering inspired. All annotations and labels must be in clear, readable English.`;

type IncomingImage = {
  data: string;
  mimeType: string;
};

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: 'Missing GEMINI_API_KEY. Add it to your environment.' },
      { status: 500 }
    );
  }

  const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  let topic: unknown;
  let image: unknown;

  try {
    ({ topic, image } = await request.json());
  } catch {
    return NextResponse.json(
      {
        error:
          "Invalid request body. Expected JSON with 'topic' and/or 'image' fields.",
      },
      { status: 400 }
    );
  }

  const hasTopic = typeof topic === 'string' && topic.trim().length > 0;
  const hasImage =
    typeof image === 'object' &&
    image !== null &&
    typeof (image as IncomingImage).data === 'string' &&
    typeof (image as IncomingImage).mimeType === 'string';

  if (!hasTopic && !hasImage) {
    return NextResponse.json(
      { error: 'Provide a topic, an image, or both.' },
      { status: 400 }
    );
  }

  if (hasTopic && topic && (topic as string).trim().length < 3) {
    return NextResponse.json(
      { error: 'Topic must be a short phrase with at least 3 characters.' },
      { status: 400 }
    );
  }

  const trimmedTopic = hasTopic
    ? (topic as string).trim().slice(0, 2000)
    : null;
  const topicLine = trimmedTopic
    ? `Topic: ${trimmedTopic}. Include labeled diagrams, handwritten annotations, and faint shadowing as if the page was scanned from a centuries-old notebook. Ensure text remains legible and not distorted.`
    : `Transform the provided reference into a DaVinci-style notebook page. Keep all handwritten annotations readable and in English.`;

  const fullPrompt = `${BASE_PROMPT}\n${topicLine}`;

  const parts: Part[] = [{ text: fullPrompt }];

  if (hasImage) {
    const incomingImage = image as IncomingImage;
    const mimeOk = /^image\/(png|jpe?g|webp)$/i.test(incomingImage.mimeType);

    if (!mimeOk) {
      return NextResponse.json(
        { error: 'Unsupported image type. Use PNG, JPG, or WEBP.' },
        { status: 400 }
      );
    }

    if (!incomingImage.data || typeof incomingImage.data !== 'string') {
      return NextResponse.json(
        { error: 'Image data is missing or invalid.' },
        { status: 400 }
      );
    }

    parts.push({
      inlineData: {
        data: incomingImage.data,
        mimeType: incomingImage.mimeType,
      },
    });
  }

  try {
    const response = await client.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts,
        },
      ],
    });

    const candidateParts = response.candidates?.[0]?.content?.parts ?? [];
    const inline = candidateParts.find(
      (part) => 'inlineData' in part && part.inlineData
    );
    const data =
      inline && 'inlineData' in inline ? inline.inlineData?.data : null;

    if (!data || typeof data !== 'string') {
      return NextResponse.json(
        { error: 'Image generation failed. Please try again.' },
        { status: 502 }
      );
    }

    const dataUrl = `data:image/png;base64,${data}`;

    return NextResponse.json({ image: dataUrl });
  } catch (error) {
    console.error('Image generation error', error);

    return NextResponse.json(
      {
        error: 'Unable to generate image at the moment. Please retry shortly.',
      },
      { status: 500 }
    );
  }
}
