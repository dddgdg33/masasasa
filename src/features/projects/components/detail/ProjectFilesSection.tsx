import React from 'react';
import { FileTextIcon, PencilIcon, SendIcon } from 'lucide-react';
import { Project } from '../../../../types';
import { SectionCard, SectionHeading } from './detailShared';

interface ProjectFilesSectionProps {
  selectedProject: Project;
  isEditingFinalLink: boolean;
  tempFinalLink: string;
  setTempFinalLink: React.Dispatch<React.SetStateAction<string>>;
  setIsEditingFinalLink: React.Dispatch<React.SetStateAction<boolean>>;
  onSaveFinalLink: () => Promise<void>;
  onSendFinalLink: () => void;
  actionButton: React.ReactNode;
}

export const ProjectFilesSection: React.FC<ProjectFilesSectionProps> = ({
  selectedProject,
  isEditingFinalLink,
  tempFinalLink,
  setTempFinalLink,
  setIsEditingFinalLink,
  onSaveFinalLink,
  onSendFinalLink,
  actionButton,
}) => (
  <div className="space-y-3.5 pt-3 border-t border-slate-200">
    <SectionHeading title="File & Tautan Penting" action={actionButton} />
    <SectionCard>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#2A3547]">Brief / Moodboard</p>
            <p className="text-xs text-[#5A6A85] mt-0.5">Link internal untuk tim</p>
          </div>
          {selectedProject.driveLink ? (
            <a href={selectedProject.driveLink} target="_blank" rel="noopener noreferrer" className="button-secondary !py-1.5 !px-3 text-xs inline-flex items-center gap-1.5 shrink-0 border border-slate-200 bg-white text-[#2A3547]">
              <FileTextIcon className="w-3.5 h-3.5 text-brand-accent" /> Buka
            </a>
          ) : <span className="text-xs text-[#5A6A85] italic shrink-0">Belum ada</span>}
        </div>

        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#2A3547]">File dari Pengantin</p>
            <p className="text-xs text-[#5A6A85] mt-0.5">Foto / dokumen diterima dari pengantin</p>
          </div>
          {selectedProject.clientDriveLink ? (
            <a href={selectedProject.clientDriveLink} target="_blank" rel="noopener noreferrer" className="button-secondary !py-1.5 !px-3 text-xs inline-flex items-center gap-1.5 shrink-0 border border-slate-200 bg-white text-[#2A3547]">
              <FileTextIcon className="w-3.5 h-3.5 text-brand-accent" /> Buka
            </a>
          ) : <span className="text-xs text-[#5A6A85] italic shrink-0">Belum ada</span>}
        </div>

        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#2A3547]">File Jadi (Hasil Akhir)</p>
              <p className="text-xs text-[#5A6A85] mt-0.5">Link hasil dokumentasi untuk dikirim ke pengantin</p>
            </div>
            {!isEditingFinalLink && (
              <div className="flex items-center gap-1.5">
                {selectedProject.finalDriveLink && (
                  <button onClick={onSendFinalLink} className="btn-box-wa !py-1.5 !px-2.5 text-xs">
                    <SendIcon className="w-3.5 h-3.5 text-white" /> <span>Kirim WA</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setTempFinalLink(selectedProject.finalDriveLink || '');
                    setIsEditingFinalLink(true);
                  }}
                  className="btn-box-edit !py-1.5 !px-2.5 text-xs"
                >
                  <PencilIcon className="w-3.5 h-3.5" /> <span>Edit</span>
                </button>
              </div>
            )}
          </div>
          {isEditingFinalLink ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
              <input
                type="url"
                value={tempFinalLink}
                onChange={e => setTempFinalLink(e.target.value)}
                placeholder="https://drive.google.com/…"
                className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-[#2A3547] focus:outline-none focus:border-brand-accent transition-all"
              />
              <div className="flex items-center gap-2">
                <button onClick={() => void onSaveFinalLink()} className="flex-1 sm:flex-none button-primary !py-2 !px-3.5 text-xs">Simpan</button>
                <button onClick={() => setIsEditingFinalLink(false)} className="flex-1 sm:flex-none px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 bg-white text-[#5A6A85] hover:text-[#2A3547]">Batal</button>
              </div>
            </div>
          ) : selectedProject.finalDriveLink ? (
            <a href={selectedProject.finalDriveLink} target="_blank" rel="noopener noreferrer" className="block text-xs sm:text-sm text-brand-accent hover:underline font-bold break-all bg-white p-2.5 rounded-lg border border-slate-200">
              {selectedProject.finalDriveLink}
            </a>
          ) : (
            <p className="text-xs text-[#5A6A85] italic">Belum tersedia — klik Edit untuk menambahkan.</p>
          )}
        </div>
      </div>
    </SectionCard>
  </div>
);
