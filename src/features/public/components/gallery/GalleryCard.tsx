import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Gallery } from '../../../../types';
import {
    CameraIcon,
    FileTextIcon,
    LinkIcon,
    MapPinIcon,
    TrashIcon,
} from '../../../../constants';
import { getGalleryPublicRouteId } from '../../../../utils/publicRouting';

interface GalleryCardProps {
    gallery: Gallery;
    allGalleries: Gallery[];
    uploadingCoverGalleryId: string | null;
    onUploadCoverImage: (e: React.ChangeEvent<HTMLInputElement>, galleryId: string) => void;
    onEdit: (gallery: Gallery) => void;
    onCopyPublicLink: (gallery: Gallery) => void;
    onDelete: (galleryId: string) => void;
}

const GalleryCard: React.FC<GalleryCardProps> = ({
    gallery,
    allGalleries,
    uploadingCoverGalleryId,
    onUploadCoverImage,
    onEdit,
    onCopyPublicLink,
    onDelete,
}) => {
    const isUploadingCover = uploadingCoverGalleryId === gallery.id;
    const anyUploadingCover = uploadingCoverGalleryId !== null;
    return (
    <div className="glass-card card-hover-lift rounded-2xl flex flex-col overflow-hidden border border-brand-border/50 shadow-sm group">
        <div className="h-44 bg-brand-bg relative overflow-hidden group-hover:shadow-inner transition-shadow">
            {gallery.cover_image_url ? (
                <img
                    src={gallery.cover_image_url}
                    alt={gallery.title}
                    loading="lazy"
                    width="400"
                    height="300"
                    className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                    decoding="async"
                />
            ) : gallery.images.length > 0 ? (
                <img
                    src={gallery.images[0].url}
                    alt={gallery.title}
                    loading="lazy"
                    width="400"
                    height="300"
                    className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                    decoding="async"
                />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-brand-text-secondary/40 bg-brand-input/50">
                    <CameraIcon className="w-12 h-12 mb-2 opacity-50" />
                    <span className="text-xs font-medium uppercase tracking-wider">Tanpa Cover</span>
                </div>
            )}

            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <label className={`bg-white/20 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${anyUploadingCover && !isUploadingCover ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-white/30'}`}>
                    {isUploadingCover ? 'Mengunggah...' : 'Ganti Cover'}
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={anyUploadingCover}
                        onChange={(e) => onUploadCoverImage(e, gallery.id)}
                    />
                </label>
            </div>

            <div className="absolute top-3 right-3 flex gap-1.5 flex-wrap justify-end">
                <span className="bg-black/60 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-xs font-medium border border-white/10 shadow-sm">
                    {gallery.images.length} foto
                </span>
                {gallery.pdf_url && (
                    <span className="solid-orange text-white px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide shadow-sm">
                        PDF
                    </span>
                )}
            </div>
        </div>

        <div className="p-5 flex-grow flex flex-col bg-brand-surface/40">
            <div className="flex items-start justify-between mb-3 gap-2">
                <h3 className="font-bold text-base md:text-lg text-brand-text-light line-clamp-2 leading-tight flex-grow">{gallery.title}</h3>
                {gallery.is_public && (
                    <span className="flex-shrink-0 text-[10px] font-bold uppercase tracking-wider bg-green-500/10 text-green-600 border border-green-500/20 px-2 py-0.5 rounded-full mt-0.5">
                        Publik
                    </span>
                )}
            </div>

            <p className="text-xs font-medium text-brand-accent mb-3 flex items-center gap-1.5 bg-brand-accent/5 self-start px-2.5 py-1 rounded-full border border-brand-accent/10">
                <MapPinIcon className="w-3.5 h-3.5" />
                {gallery.region}
            </p>

            {gallery.description && (
                <p className="text-xs text-brand-text-secondary mb-4 line-clamp-2 flex items-start gap-1.5">
                    <FileTextIcon className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 opacity-60" />
                    <span className="leading-relaxed">{gallery.description}</span>
                </p>
            )}

            <div className="mt-auto flex items-center gap-2 pt-4 border-t border-brand-border/50">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                        type="button"
                        onClick={() => onEdit(gallery)}
                        className="button-secondary !w-9 !h-9 !p-0 text-brand-text-secondary hover:text-orange-600 hover:border-orange-300 hover:bg-orange-600/5"
                        title="Edit Pricelist"
                        aria-label="Edit Pricelist"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                    {gallery.is_public && (
                        <>
                            <a
                                href={`/#/gallery/${getGalleryPublicRouteId(gallery, allGalleries)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="button-secondary !w-9 !h-9 !p-0 text-brand-text-secondary hover:text-teal-600 hover:border-teal-300 hover:bg-teal-600/5"
                                title="Buka Halaman Publik"
                                aria-label="Buka Halaman Publik"
                            >
                                <ExternalLink className="w-4 h-4" />
                            </a>
                            <button
                                type="button"
                                onClick={() => onCopyPublicLink(gallery)}
                                className="button-secondary !w-9 !h-9 !p-0 text-brand-text-secondary hover:text-blue-600 hover:border-blue-300 hover:bg-blue-600/5"
                                title="Salin Link Publik"
                                aria-label="Salin Link Publik"
                            >
                                <LinkIcon className="w-4 h-4" />
                            </button>
                        </>
                    )}
                    <button
                        type="button"
                        onClick={() => onDelete(gallery.id)}
                        className="button-secondary !w-9 !h-9 !p-0 text-brand-text-secondary hover:text-red-600 hover:border-red-300 hover:bg-red-600/5"
                        title="Hapus Pricelist"
                        aria-label="Hapus Pricelist"
                    >
                        <TrashIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    </div>
    );
};

export default GalleryCard;
