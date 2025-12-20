'use client';

import { useState } from 'react';
import { summarizeUrl, summarizeText } from '../../lib/action';
import { DEFAULT_LLM_MODEL, getClientModelOptions } from '../../lib/llmModels';

export default function Home() {
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [model, setModel] = useState(DEFAULT_LLM_MODEL);
  const [language, setLanguage] = useState('zh');
  const [copyStatus, setCopyStatus] = useState('');
  const [activeTab, setActiveTab] = useState('url'); // 'url' or 'text'

  const modelOptions = getClientModelOptions();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSummary('');
    setCopyStatus('');
    
    try {
      let result;
      if (activeTab === 'url') {
        if (!url.trim()) {
          setError('Please enter a URL');
          setLoading(false);
          return;
        }
        result = await summarizeUrl(url, model, language);
      } else {
        if (!text.trim()) {
          setError('Please enter some text to summarize');
          setLoading(false);
          return;
        }
        result = await summarizeText(text, model, language);
      }
      
      if (result.error) {
        setError(result.error);
      } else {
        setSummary(result.summary);
      }
    } catch {
      setError('An unexpected error occurred');
    }
    setLoading(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyStatus('Copied to clipboard');
    } catch {
      setCopyStatus('Copy failed (browser blocked clipboard access)');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary-${language}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white p-10 rounded-xl shadow-lg w-full max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Summarize webpages or text with one click</h1>
          <p className="mt-2 text-sm text-gray-600">
            Paste a URL or text, pick a model, and get a concise Chinese or English summary.
          </p>
          <div className="mt-4">
            <a 
              href="https://youtube-video-summarizer-qa.vercel.app/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
            >
              <span>📺</span>
              <span>Summarize YouTube Videos Click Here</span>
            </a>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('url')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'url'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Enter URL
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'text'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Paste Text
            </button>
          </nav>
        </div>
        
        <form onSubmit={handleSubmit} className="mb-8">
          {activeTab === 'url' ? (
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter URL to summarize"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
              required
            />
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste text to summarize (minimum 100 characters)"
              className="w-full p-3 border border-gray-300 rounded-md mb-4 min-h-[120px]"
              rows={6}
              required
            />
          )}

          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="llm-model">
            Summary model
          </label>
          <select
            id="llm-model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={loading}
            className="w-full p-3 border border-gray-300 rounded-md mb-2 bg-white disabled:bg-gray-100"
          >
            {modelOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mb-4">Selected: {model}</p>

          <fieldset className="mb-4">
            <legend className="block text-sm font-medium text-gray-700 mb-2">Summary language</legend>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  name="summary-language"
                  value="zh"
                  checked={language === 'zh'}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={loading}
                />
                Chinese
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  name="summary-language"
                  value="en"
                  checked={language === 'en'}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={loading}
                />
                English
              </label>
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white p-3 rounded-md hover:bg-blue-600 disabled:bg-gray-400"
          >
            {loading ? 'Generating...' : 'Generate Summary'}
          </button>
        </form>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {summary && (
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-2">
              <h2 className="text-lg font-semibold">
                Summary ({language === 'en' ? 'English' : 'Chinese'}):
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
                >
                  Download
                </button>
              </div>
            </div>
            {copyStatus && <p className="text-xs text-gray-500 mb-2">{copyStatus}</p>}
            <p className="text-gray-700">{summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}
