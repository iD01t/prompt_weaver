import React, { useState, useEffect } from 'react';
import {
  FileText, Folder, CheckSquare, Search, Copy,
  Trash2, FileCode, Zap, Database, BrainCircuit
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock Data for Files
const MOCK_FILES = [
  { path: 'src/main.go', tokens: 450, isDir: false },
  { path: 'src/auth/login.go', tokens: 120, isDir: false },
  { path: 'src/auth/signup.go', tokens: 150, isDir: false },
  { path: 'src/utils', isDir: true },
  { path: 'src/utils/helpers.go', tokens: 80, isDir: false },
  { path: 'README.md', tokens: 1200, isDir: false },
  { path: 'go.mod', tokens: 40, isDir: false },
];

function App() {
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [selectedModel, setSelectedModel] = useState('GPT-4 Turbo');
  const models = {
    'GPT-4 Turbo': { limit: 128000, price: 0.03 }, // $0.03 / 1k input
    'Claude 3 Opus': { limit: 200000, price: 0.015 }, // $0.015 / 1k input
    'Llama 3 Local': { limit: 8096, price: 0.00 }
  };

  const currentModel = models[selectedModel];

  const [totalTokens, setTotalTokens] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('explorer'); // 'explorer' | 'semantic'

  const MAX_TOKENS = 128000; // GPT-4 Turbo context window

  const toggleFile = (file) => {
    if (selectedFiles.find(f => f.path === file.path)) {
      setSelectedFiles(selectedFiles.filter(f => f.path !== file.path));
    } else {
      setSelectedFiles([...selectedFiles, file]);
    }
  };

  useEffect(() => {
    const sum = selectedFiles.reduce((acc, f) => acc + f.tokens, 0);
    setTotalTokens(sum);
  }, [selectedFiles]);

  const handleSemanticSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;

    setIsSearching(true);
    // Simulate Backend API Call
    await new Promise(r => setTimeout(r, 600));

    // Mock Results based on query
    setSearchResults([
      { path: 'src/auth/login.go', snippet: 'func Login(u User) { ... // Validates generic auth flow }', score: 0.95 },
      { path: 'src/auth/signup.go', snippet: 'func Signup(u User) { ... // Creates new generic user }', score: 0.88 },
      { path: 'src/main.go', snippet: '// Main entrypoint initializing auth routes', score: 0.72 },
    ]);
    setIsSearching(false);
  };


  const copyToClipboard = () => {
    // Pro Preamble for LLMs
    let text = `I will provide you with a codebase context. Please analyze the following files and help me with my request.\n\n`;

    text += selectedFiles.map(f => {
      const ext = f.path.split('.').pop();
      return `\n// File: ${f.path}\n\`\`\`${ext}\n// ... Code content simulation for ${f.tokens} tokens ...\n\`\`\``;
    }).join('\n');

    navigator.clipboard.writeText(text);
    alert(`Copied context for ${selectedModel}! Includes generic preamble.`);
  };


  return (
    <div className="flex h-screen bg-[#1e1e1e] text-[#cccccc] font-sans">

      {/* SIDEBAR */}
      <div className="w-80 border-r border-[#333333] flex flex-col bg-[#252526]">
        <div className="h-12 flex items-center px-4 border-b border-[#333333] font-bold text-sm tracking-wide">
          <BrainCircuit size={18} className="mr-2 text-blue-400" />
          PROMPT WEAVER
        </div>

        {/* Tabs */}
        <div className="flex text-xs font-bold border-b border-[#333333]">
          <button
            onClick={() => setActiveTab('explorer')}
            className={`flex-1 py-3 flex items-center justify-center gap-2 hover:bg-[#2a2d2e] ${activeTab === 'explorer' ? 'border-b-2 border-blue-400 text-white' : 'text-[#858585]'}`}
          >
            <Folder size={14} /> EXPLORER
          </button>
          <button
            onClick={() => setActiveTab('semantic')}
            className={`flex-1 py-3 flex items-center justify-center gap-2 hover:bg-[#2a2d2e] ${activeTab === 'semantic' ? 'border-b-2 border-purple-400 text-white' : 'text-[#858585]'}`}
          >
            <Database size={14} /> SEMANTIC
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-2">

          {/* EXPLORER TAB */}
          {activeTab === 'explorer' && (
            <div className="space-y-1">
              {MOCK_FILES.map((file, idx) => (
                file.isDir ? (
                  <div key={idx} className="flex items-center gap-2 px-2 py-1 text-[#cccccc] hover:bg-[#2a2d2e] cursor-pointer">
                    <Folder size={16} className="text-[#dcb67a]" />
                    <span className="text-sm">{file.path}</span>
                  </div>
                ) : (
                  <div
                    key={idx}
                    onClick={() => toggleFile(file)}
                    className={`flex items-center gap-2 px-2 py-1 cursor-pointer hover:bg-[#2a2d2e] ${selectedFiles.find(f => f.path === file.path) ? 'bg-[#37373d]' : ''}`}
                  >
                    <CheckSquare size={16} className={selectedFiles.find(f => f.path === file.path) ? 'text-blue-400' : 'text-[#424242]'} />
                    <FileCode size={16} className="text-[#519aba]" />
                    <div className="flex-1 text-sm truncate">{file.path.split('/').pop()}</div>
                    <div className="text-xs text-[#6e7681] font-mono">{file.tokens}t</div>
                  </div>
                )
              ))}
            </div>
          )}

          {/* SEMANTIC TAB */}
          {activeTab === 'semantic' && (
            <div className="p-2 space-y-4">
              <form onSubmit={handleSemanticSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search (e.g. 'Authentication logic')"
                  className="w-full bg-[#3c3c3c] border border-[#3c3c3c] focus:border-purple-500 rounded px-3 py-2 text-sm text-white focus:outline-none placeholder-[#858585]"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
                <Search className="absolute right-3 top-2.5 text-[#858585]" size={14} />
              </form>

              {isSearching && (
                <div className="text-center py-8 text-[#858585] text-xs animate-pulse">
                  <Database className="mx-auto mb-2 opacity-50" size={24} />
                  Scanning Vector Space...
                </div>
              )}

              <div className="space-y-2">
                {searchResults.map((res, i) => (
                  <div key={i} className="group bg-[#2d2d2d] rounded p-2 border border-transparent hover:border-purple-500/50 cursor-pointer" onClick={() => toggleFile({ path: res.path, tokens: 300 })}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-purple-300">{res.path}</span>
                      <span className="text-[10px] bg-purple-900/50 text-purple-400 px-1 rounded">{(res.score * 100).toFixed(0)}% Match</span>
                    </div>
                    <p className="text-[10px] text-[#858585] font-mono truncate">{res.snippet}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Bottom Status */}
        <div className="h-8 bg-blue-900 text-white flex items-center px-4 text-xs justify-between">
          <span>{selectedFiles.length} files selected</span>
          <span>Workspace Clean</span>
        </div>
      </div>

      {/* MAIN EDITOR PREVIEW */}
      <div className="flex-1 flex flex-col bg-[#1e1e1e]">
        {/* Token Budget Header */}
        <div className="h-16 border-b border-[#333333] flex items-center px-6 justify-between bg-[#1e1e1e]">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold text-[#858585] uppercase tracking-wider">Context Window Usage</span>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-[#2a2d2e] border-none text-[10px] text-white rounded px-2 py-0.5 cursor-pointer outline-none"
              >
                {Object.keys(models).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            <div className="w-64 h-2 bg-[#333333] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(totalTokens / currentModel.limit) * 100}%` }}
                className={`h-full ${totalTokens > currentModel.limit ? 'bg-red-500' : 'bg-blue-500'}`}
              />
            </div>
            <div className="flex justify-between mt-1 text-[10px] font-mono">
              <span className={totalTokens > currentModel.limit ? "text-red-400" : "text-blue-400"}>{totalTokens.toLocaleString()} tokens</span>
              <span className="text-[#555]">{currentModel.limit.toLocaleString()} limit</span>
              <span className="ml-auto text-yellow-500 font-bold">Est. Cost: ${((totalTokens / 1000) * currentModel.price).toFixed(3)}</span>
            </div>
          </div>

          <button
            onClick={copyToClipboard}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-900/20"
          >
            <Copy size={16} />
            Copy Context
          </button>
        </div>


        {/* Code View */}
        <div className="flex-1 p-8 overflow-y-auto bg-[#1e1e1e]">
          <AnimatePresence>
            {selectedFiles.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-[#333333]">
                <BrainCircuit size={64} className="mb-4 opacity-50" />
                <p className="text-lg font-medium text-[#444]">No files woven yet.</p>
                <p className="text-sm">Select files from the Explorer or use Semantic Search.</p>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-6">
                {selectedFiles.map((file, i) => (
                  <motion.div
                    key={file.path}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-[#1e1e1e] border border-[#333333] rounded-lg overflow-hidden shadow-xl"
                  >
                    <div className="bg-[#252526] px-4 py-2 flex items-center justify-between border-b border-[#333333]">
                      <span className="text-sm font-mono text-[#9cdcfe]">{file.path}</span>
                      <button onClick={() => toggleFile(file)} className="text-[#858585] hover:text-[#d4d4d4]">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="p-4 font-mono text-xs text-[#d4d4d4] opacity-70">
                      {`// ... Code content simulation for ${file.path} ...\n// ...\n// ...`}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}

export default App;
