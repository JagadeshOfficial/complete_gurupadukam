import React, { useState } from 'react';
import { handleFileToBase64 } from '../constants';

export const ImageUploadField: React.FC<{ 
  label: string, 
  value: string, 
  onChange: (val: string) => void, 
  placeholder: string,
  error?: string
}> = ({ label, value = '', onChange, placeholder, error }) => {
  const [uploadMode, setUploadMode] = useState<'upload' | 'url'>((value || '').startsWith('data:image') || !(value || '').startsWith('http') ? 'upload' : 'url');
  const [preview, setPreview] = useState(value || '');

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await handleFileToBase64(file);
        setPreview(base64);
        onChange(base64);
      } catch (err) {
        alert('Failed to process image file');
      }
    }
  };

  return (
    <div className="space-y-1 text-left">
      <div className="flex justify-between items-center mb-1">
        <label className="block text-xs font-bold text-gray-600 font-cinzel">{label}</label>
        <div className="flex gap-2 text-[9px] font-bold font-cinzel uppercase">
          <button
            type="button"
            onClick={() => setUploadMode('upload')}
            className={`px-2 py-0.5 rounded transition-all cursor-pointer ${uploadMode === 'upload' ? 'bg-maroon text-gold-pale font-bold' : 'text-gray-400 hover:text-maroon'}`}
          >
            Upload Device
          </button>
          <button
            type="button"
            onClick={() => setUploadMode('url')}
            className={`px-2 py-0.5 rounded transition-all cursor-pointer ${uploadMode === 'url' ? 'bg-maroon text-gold-pale font-bold' : 'text-gray-400 hover:text-maroon'}`}
          >
            URL Link
          </button>
        </div>
      </div>

      {uploadMode === 'upload' ? (
        <div className={`border-2 border-dashed rounded-xl p-3 text-center transition-all ${error ? 'border-red-500 bg-red-50/10' : 'border-gold/30 hover:border-maroon/50 bg-[#FCFBF8]'}`}>
          {preview ? (
            <div className="flex items-center gap-3">
              <img src={preview} alt="Preview" className="w-12 h-12 object-cover rounded-lg border border-gold/30 shadow-sm" />
              <div className="flex-grow text-left">
                <span className="text-[10px] text-emerald-700 font-bold block">✓ Image Sourced</span>
                <button
                  type="button"
                  onClick={() => { setPreview(''); onChange(''); }}
                  className="text-[9px] text-red-650 hover:underline font-bold transition-all cursor-pointer"
                >
                  Remove File
                </button>
              </div>
            </div>
          ) : (
            <label className="cursor-pointer block py-2">
              <span className="text-[10px] font-semibold text-maroon hover:underline font-cinzel">Choose Image File...</span>
              <input
                type="file"
                accept="image/*"
                onChange={onFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>
      ) : (
        <input
          type="text"
          value={value.startsWith('data:image') ? '' : value}
          onChange={(e) => { setPreview(e.target.value); onChange(e.target.value); }}
          placeholder={placeholder}
          className={`block w-full px-3 py-2 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-white rounded-lg ${error ? 'border-red-500' : 'border-gold/30'}`}
        />
      )}
      {error && <p className="text-red-600 text-[10px] font-semibold font-sans mt-0.5">⚠️ {error}</p>}
    </div>
  );
};
