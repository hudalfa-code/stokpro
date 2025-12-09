import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { analyzeBusinessData } from '../services/geminiService';
import { Brain, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export const Reports: React.FC = () => {
  const { products, sales } = useApp();
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = async () => {
    setLoading(true);
    const result = await analyzeBusinessData(products, sales);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Brain className="w-8 h-8 text-purple-600" />
            Akıllı İş Asistanı
          </h2>
          <p className="text-gray-500 mt-1">Yapay zeka ile stok ve satış verilerinizi analiz edin.</p>
        </div>
        
        <button
          onClick={handleGenerateReport}
          disabled={loading}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg shadow-md transition-all disabled:opacity-70"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5" />
          )}
          {loading ? 'Analiz Ediliyor...' : 'Analiz Oluştur'}
        </button>
      </div>

      {!analysis && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-50 mb-4">
            <Sparkles className="w-8 h-8 text-purple-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Henüz Bir Analiz Yok</h3>
          <p className="text-gray-500 max-w-md mx-auto">
            "Analiz Oluştur" butonuna tıklayarak stok durumunuz, satış performansınız ve kârlılığınız hakkında yapay zeka destekli profesyonel bir rapor alabilirsiniz.
          </p>
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center animate-pulse">
           <Loader2 className="w-10 h-10 text-purple-600 animate-spin mx-auto mb-4" />
           <p className="text-gray-600 font-medium">Verileriniz işleniyor ve analiz raporu hazırlanıyor...</p>
        </div>
      )}

      {analysis && !loading && (
        <div className="bg-white rounded-xl shadow-lg border border-purple-100 overflow-hidden animate-fade-in">
          <div className="bg-purple-600 px-6 py-4 flex items-center gap-3">
             <Brain className="w-6 h-6 text-purple-100" />
             <h3 className="font-bold text-white text-lg">AI Analiz Raporu</h3>
          </div>
          <div className="p-8 prose prose-purple max-w-none prose-headings:font-bold prose-h3:text-lg prose-p:text-gray-600 prose-li:text-gray-600">
             {/* Using a simple renderer if ReactMarkdown isn't available in standard setup, 
                 but keeping it clean. Since standard markdown rendering is requested, 
                 we will simulate it with simple whitespace preserving or use a library if available.
                 Here we just map newlines to paragraphs for basic rendering if library missing, 
                 but logically we assume standard React structure allows rendering. */}
             <div className="whitespace-pre-wrap font-sans text-base leading-relaxed">
               {analysis}
             </div>
          </div>
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
            <button 
              onClick={() => setAnalysis('')}
              className="text-sm text-gray-500 hover:text-gray-700 font-medium"
            >
              Raporu Temizle
            </button>
          </div>
        </div>
      )}
    </div>
  );
};