import React from 'react';
import { PlusIcon, TrashIcon, VideoIcon } from 'lucide-react';
import { VendorProfileVideo } from '../../../types';
import { getEmbedVideoUrl } from '../../../utils/videoUtils';

interface VendorVideosSectionProps {
  videos: VendorProfileVideo[];
  newVideo: { title: string; url: string };
  setNewVideo: React.Dispatch<React.SetStateAction<{ title: string; url: string }>>;
  onAddVideo: (e: React.FormEvent) => void;
  onDeleteVideo: (id: string) => void;
}

const VendorVideosSection: React.FC<VendorVideosSectionProps> = ({
  videos,
  newVideo,
  setNewVideo,
  onAddVideo,
  onDeleteVideo,
}) => (
  <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-6">
    <div className="border-b border-brand-border pb-4 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-bold text-brand-text-primary flex items-center gap-2">
          <VideoIcon className="w-5 h-5 text-brand-accent" />
          Section Video
        </h2>
        <p className="text-xs text-brand-text-secondary mt-0.5">
          Tampilkan video teaser atau sinematik highlight pernikahan (YouTube / Vimeo) di halaman profil publik.
        </p>
      </div>
    </div>

    <form onSubmit={onAddVideo} className="bg-brand-input/50 border border-brand-border rounded-xl p-4 space-y-3">
      <span className="text-xs font-bold text-brand-text-primary uppercase tracking-wider block">Tambah Video Baru</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-brand-text-secondary mb-1">Judul / Keterangan Video</label>
          <input
            type="text"
            value={newVideo.title}
            onChange={e => setNewVideo({ ...newVideo, title: e.target.value })}
            placeholder="Contoh: Cinematic Wedding Highlight"
            className="w-full px-3 py-2 text-sm rounded-lg bg-brand-surface border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-brand-text-secondary mb-1">Link URL Video (YouTube / Vimeo)</label>
          <input
            type="text"
            required
            value={newVideo.url}
            onChange={e => setNewVideo({ ...newVideo, url: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full px-3 py-2 text-sm rounded-lg bg-brand-surface border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-accent text-white rounded-lg text-xs font-bold hover:bg-brand-accent/90 transition-colors"
        >
          <PlusIcon className="w-3.5 h-3.5" />
          Tambah Video
        </button>
      </div>
    </form>

    {videos.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {videos.map(vid => {
          const embedUrl = getEmbedVideoUrl(vid.url);
          return (
            <div key={vid.id} className="border border-brand-border rounded-xl p-3 bg-brand-surface space-y-2 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-brand-text-primary line-clamp-1">{vid.title}</span>
                <button
                  type="button"
                  onClick={() => onDeleteVideo(vid.id)}
                  className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                  title="Hapus Video"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
              <div className="aspect-video rounded-lg overflow-hidden bg-black/90 relative">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={vid.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                    URL video tidak valid
                  </div>
                )}
              </div>
              <p className="text-[11px] text-brand-text-secondary truncate">{vid.url}</p>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="text-center py-8 text-brand-text-secondary border-2 border-dashed border-brand-border rounded-xl">
        <VideoIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p className="text-xs">Belum ada video yang ditambahkan.</p>
      </div>
    )}
  </div>
);

export default VendorVideosSection;
