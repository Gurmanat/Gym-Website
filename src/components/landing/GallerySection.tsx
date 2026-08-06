import React, { useState, useEffect } from 'react';
import { Camera, Eye, X } from 'lucide-react';
import { GalleryItem } from '../../types';
import { getGallery } from '../../services/firestore';

export const GallerySection: React.FC = () => {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [category, setCategory] = useState<string>('All');
  const [activeImage, setActiveImage] = useState<GalleryItem | null>(null);

  useEffect(() => {
    getGallery().then(setGallery).catch(console.error);
  }, []);

  const categories = ['All', 'Equipment', 'Classes', 'Facilities', 'Community'];
  const filtered = category === 'All' ? gallery : gallery.filter(g => g.category === category);

  return (
    <section className="py-24 bg-slate-900/40 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
              <Camera className="w-3.5 h-3.5" /> World-Class Facilities
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              FitHub Facility & Arena <br />
              <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
                Photo Gallery
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveImage(item)}
              className="group relative h-64 rounded-3xl overflow-hidden border border-slate-800 cursor-pointer bg-slate-900"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-95 transition" />

              <div className="absolute bottom-4 left-4 right-4">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  {item.category}
                </span>
                <h4 className="text-sm font-bold text-white leading-snug">{item.title}</h4>
              </div>

              <div className="absolute top-4 right-4 p-2 rounded-xl bg-slate-950/80 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition">
                <Eye className="w-4 h-4 text-amber-400" />
              </div>
            </div>
          ))}
        </div>

        {/* Modal Lightbox */}
        {activeImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div className="relative max-w-4xl w-full rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl">
              <button
                onClick={() => setActiveImage(null)}
                className="absolute top-4 right-4 z-10 p-2 text-slate-400 hover:text-white bg-slate-950/80 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
              <img src={activeImage.imageUrl} alt={activeImage.title} className="w-full max-h-[70vh] object-cover" />
              <div className="p-6 bg-slate-900 border-t border-slate-800">
                <span className="text-xs font-bold text-amber-400 uppercase">{activeImage.category}</span>
                <h3 className="text-xl font-bold text-white mt-1">{activeImage.title}</h3>
                {activeImage.caption && <p className="text-xs text-slate-400 mt-2">{activeImage.caption}</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
