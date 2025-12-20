import Link from "next/link";
import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-72px)] bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12">
      <div className="mx-auto w-full max-w-3xl rounded-xl bg-white p-10 shadow-lg">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="shrink-0">
            <Image
              src="/yphi.jpg"
              alt="Lauren"
              width={144}
              height={144}
              className="h-36 w-36 rounded-xl object-cover ring-1 ring-gray-200"
              priority
            />
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">About</h1>
            <p className="mt-4 text-gray-700">
              Lauren&apos;s URL Summarizer is a simple tool for turning long webpages or text into concise Chinese/English
              summaries. It extracts the main article content and lets you choose which Large Language
              Model (LLM) to use for the summary.
            </p>
            <p className="mt-4 text-gray-700">
              Model availability depends on the configured provider and your API plan. If you hit rate
              limits, wait a bit and try again, or switch to a different model.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
          >
            Back to summarizer
          </Link>
        </div>
      </div>
    </div>
  );
}
