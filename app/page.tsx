'use client';

import Image from 'next/image';
import { FormEvent, useState } from 'react';

const exampleTopics = [
  'Clockwork orchard pollination rig',
  'Self-balancing ornithopter glider',
  'Tidal energy loom for coastal towns',
];

export default function Home() {
  const [topic, setTopic] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{
    data: string;
    mimeType: string;
  } | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const canSubmit =
    (!loading && topic.trim().length >= 3) || (!!imagePayload && !loading);

  async function encodeFile(file: File) {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) {
      setError('Use PNG, JPG, or WEBP images.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image too large. Please keep under 10MB.');
      return;
    }

    setError(null);
    setStatus('Preparing reference image...');

    const base64 = await encodeFile(file);
    setImagePayload({ data: base64, mimeType: file.type });
    setImagePreview(URL.createObjectURL(file));
    setStatus('Reference image attached.');
  };

  const clearImage = () => {
    setImagePayload(null);
    setImagePreview(null);
  };

  const generateImage = async (subject: string) => {
    const cleanedTopic = subject.trim();

    if (cleanedTopic.length > 2000) {
      setError('Topic too long. Please keep it under 2000 characters.');
      return;
    }

    if (!cleanedTopic && !imagePayload) {
      setError('Provide a topic, a reference image, or both.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatus('Sketching parchment strokes...');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: cleanedTopic || undefined,
          image: imagePayload ?? undefined,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? 'Something went wrong.');
        setStatus(null);
        return;
      }

      setImageUrl(payload.image);
      setStatus('Finished. Ready for inspection.');
    } catch (err) {
      console.error(err);
      setError('Network error. Please try again.');
      setStatus(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await generateImage(topic);
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-[#201208]">
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[url('/bg.png')] bg-cover bg-center"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_15%_20%,rgba(150,104,45,0.12),transparent_35%),radial-gradient(circle_at_85%_10%,rgba(72,43,12,0.12),transparent_30%),#f6f0e6] opacity-90 mix-blend-multiply"
        aria-hidden
      />
      <div className="relative z-10 mx-auto flex max-w-5xl flex-col gap-10 px-6 pb-16 pt-12 md:px-10">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="ink-heading text-3xl sm:text-4xl">
              Old Inventor&apos;s Notebook
            </p>
            <p className="max-w-2xl text-base text-[#4b2e16]">
              Turn any topic into a DaVinci-style notebook sketch with aged
              parchment, ink annotations, and crosshatched diagrams. Built with
              Next.js and the OpenAI Images API.
            </p>
          </div>
        </header>

        <section className="paper-texture faint-grid rounded-3xl border border-[#c6ab7d] p-7 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="topic"
                className="ink-heading text-xl text-[#2f1b0c]"
              >
                Topic to Illustrate
              </label>
              <p className="text-sm text-[#5c3b21]">
                Describe the concept, device, or phenomenon. I&apos;ll render it
                as if discovered in an inventor&apos;s journal.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <input
                id="topic"
                name="topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                maxLength={2000}
                placeholder="e.g. Helical water elevator for hillside farms"
                className="h-[52px] w-full rounded-2xl border border-[#c5a77f] bg-[#fdf7ea]/90 px-4 text-base text-[#2f1b0c] shadow-inner outline-none ring-2 ring-transparent transition focus:border-[#a57a3f] focus:ring-[#d1b076]"
              />
              <label
                className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#8c5a24] bg-[#fdf7ea]/90 px-4 text-sm font-medium text-[#3c250f] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md md:w-auto"
                title="Attach reference image"
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleImageChange}
                />
                <span className="sr-only">Attach reference image</span>
                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className="h-7 w-7 text-[#7a4d1c] drop-shadow-[0_1px_1px_rgba(92,54,20,0.22)]"
                >
                  <path
                    fill="currentColor"
                    d="M7.757 16.243a3 3 0 0 0 4.243 0l4.95-4.95a2 2 0 0 0-2.829-2.829l-4.243 4.243a1 1 0 1 0 1.414 1.414l3.536-3.536.707.707-3.536 3.536a2 2 0 1 1-2.829-2.829l4.243-4.243a3 3 0 1 1 4.243 4.243l-4.95 4.95a4 4 0 1 1-5.657-5.657l3.536-3.536.707.707-3.536 3.536a3 3 0 0 0 0 4.243Z"
                  />
                </svg>
              </label>
              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full rounded-2xl bg-gradient-to-r from-[#8c5a24] to-[#3f2412] px-6 py-3 text-base font-semibold text-[#f6e9d4] shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
              >
                {loading ? 'Brewing ink...' : 'Generate'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {exampleTopics.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setTopic(suggestion)}
                  className="rounded-full border border-[#b99364] bg-[#f7edd7] px-3 py-2 text-sm text-[#3c250f] transition hover:-translate-y-0.5 hover:border-[#8c5a24] hover:text-[#2b1609] hover:shadow-md"
                >
                  {suggestion}
                </button>
              ))}
              {imagePreview && (
                <div className="flex items-center gap-2 rounded-full border border-[#b99364] bg-[#f7edd7] px-3 py-2 text-sm text-[#3c250f] shadow-sm">
                  <Image
                    src={imagePreview}
                    alt="Reference preview"
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="text-xs font-semibold text-[#8c5a24] underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div
              className="flex items-center gap-3 text-sm text-[#4b2e16]"
              aria-live="polite"
            >
              {status && <span>{status}</span>}
              {error && <span className="text-[#9c332c]">{error}</span>}
            </div>
          </form>
        </section>

        <section className="relative overflow-hidden rounded-3xl border border-[#b99263] bg-[#efe3cc] shadow-2xl">
          <div className="absolute inset-0 opacity-50 mix-blend-multiply">
            <div className="h-full w-full bg-[radial-gradient(circle_at_10%_10%,rgba(0,0,0,0.04),transparent_35%),radial-gradient(circle_at_90%_20%,rgba(0,0,0,0.05),transparent_40%)]" />
          </div>

          <div className="relative grid gap-0 overflow-hidden lg:grid-cols-[1.2fr,0.8fr]">
            <div className="paper-texture faint-grid h-full w-full p-6">
              <div className="flex h-full flex-col gap-4 rounded-2xl border border-dashed border-[#b99364] bg-[#fdf7ea]/70 p-4 shadow-inner">
                {!imageUrl && !loading && (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-[#4b2e16]">
                    <p className="ink-heading text-2xl">Awaiting a topic</p>
                    <p className="max-w-xl text-base">
                      Generate to see a parchment page filled with diagrams,
                      annotations, and ink washes inspired by Leonardo&apos;s
                      notebooks.
                    </p>
                  </div>
                )}

                {loading && (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-[#4b2e16]">
                    <div
                      className="h-12 w-12 animate-spin rounded-full border-2 border-[#8c5a24]/60 border-t-transparent"
                      aria-hidden
                    />
                    <p>Rendering quill strokes...</p>
                  </div>
                )}

                {imageUrl && !loading && (
                  <div className="relative overflow-hidden rounded-xl border border-[#b99364] bg-[#fdf7ea] shadow-lg">
                    <Image
                      src={imageUrl}
                      alt={`Inventor notebook illustration for ${topic}`}
                      width={1024}
                      height={1024}
                      className="h-auto w-full"
                      priority
                      unoptimized
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="relative flex flex-col justify-between border-t border-l border-[#b99263] bg-[#e9d9bd]/90 p-6 text-[#3c250f] lg:border-t-0">
              <div className="space-y-3">
                <p className="ink-heading text-xl">Sketch notes</p>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
                  <li>
                    Prompt leans into sepia ink, graphite studies, and
                    marginalia.
                  </li>

                  <li>
                    Use the download button to save the parchment as a PNG.
                  </li>
                  <li>
                    You can attach a reference image (PNG/JPG/WEBP) for
                    image-to-image or image+text generation.
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex flex-col gap-3 text-sm">
                <a
                  href={imageUrl ?? undefined}
                  download="inventor-notebook.png"
                  className={`w-full rounded-xl border px-4 py-3 text-center font-semibold shadow-sm transition ${
                    imageUrl
                      ? 'border-[#2f1b0c] bg-[#3f2412] text-[#f7edd7] hover:brightness-110'
                      : 'cursor-not-allowed border-dashed border-[#b99263] text-[#8a6a42]'
                  }`}
                  aria-disabled={!imageUrl}
                >
                  Download
                </a>

                <p className="text-xs text-[#6a4425]">
                  Tip: Describe materials, mechanisms, and motion to coax richer
                  diagrams.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
