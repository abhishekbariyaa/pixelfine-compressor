import { ArrowUpRight, Film } from "lucide-react";
import { Icon } from "@/components/Icons";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";

export const BrandMark = ({ className = "" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="currentColor" />
    <path d="M7 13V9a2 2 0 0 1 2-2h5v2H9v4H7zm18 6v4a2 2 0 0 1-2 2h-5v-2h5v-4h2z" fill="#111" />
    <path d="m10 21 5-7 3 4 2-3 4 6H10Z" fill="#111" />
    <circle cx="21" cy="11" r="1.7" fill="#111" />
  </svg>
);

export const WorkspaceActions = ({ onBrowse, onClear, busy }: {
  onBrowse: () => void; onClear: () => void; busy: boolean;
}) => (
  <>
            <button className="quiet-button" type="button" onClick={onBrowse} disabled={busy}><Icon name="plus" size={16} /> Add images</button>
            <AlertDialog>
              <AlertDialogTrigger asChild><button className="quiet-button" type="button" disabled={busy}>Clear all</button></AlertDialogTrigger>
              <AlertDialogContent className="confirm-dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all images?</AlertDialogTitle>
                  <AlertDialogDescription>This removes the images and their settings from this workspace.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep images</AlertDialogCancel>
                  <AlertDialogAction onClick={onClear}>Clear all</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
  </>
);

const CompressorHeader = ({ count, onBrowse, onClear, busy }: {
  count: number; onBrowse: () => void; onClear: () => void; busy: boolean;
}) => (
  <header className="site-header">
    <div className="shell header-inner">
      <div className="brand"><BrandMark className="brand-mark" /><span>Smallphoto</span></div>
      <div className="header-actions">
        <nav aria-label="Other tools">
          <a className="tool-link" href="https://smallvideo.abhishekbariya.com/" target="_blank" rel="noopener noreferrer">
            <Film size={16} aria-hidden="true" />
            <span>Video compressor</span>
            <ArrowUpRight size={14} aria-hidden="true" />
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </nav>
        {count > 0 ? (
          <>
            <WorkspaceActions onBrowse={onBrowse} onClear={onClear} busy={busy} />
          </>
        ) : <span className="privacy-label"><Icon name="shield" size={16} /> On-device processing</span>}
      </div>
    </div>
  </header>
);

export default CompressorHeader;
