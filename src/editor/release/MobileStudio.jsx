import {useEffect} from 'react';
import {translate} from './translations.js';
import './mobile-studio.css';

const toolIcons = {
  Templates: '▦', Uploads: '⇧', Text: 'T', Elements: '◇', Frames: '▣',
  Layers: '▱', Pages: '▤', Mockups: '▧',
};

const mobileLabels = {
  File: 'Archivo', Canvas: 'Lienzo', Close: 'Cerrar', 'Editor actions': 'Acciones del editor',
  'Editing tools': 'Herramientas de edición', 'Close panel': 'Cerrar panel',
};
const label = (lang, key) => lang === 'es' && mobileLabels[key] || translate(lang, key);

export function MobileSheetHeading({lang, title, onClose}) {
  return (
    <div className="nvphone-sheet-heading">
      <h2>{label(lang, title)}</h2>
      <button type="button" aria-label={label(lang, 'Close')} onClick={onClose}>×</button>
    </div>
  );
}

export default function MobileStudio({
  lang, name, preview, togglePreview, undo, redo, canUndo, canRedo,
  sheet, openSheet, closeSheet, activeTool, chooseTool, zoom, fit, message,
}) {
  useEffect(() => {
    if (!sheet || preview) return;
    const closeOnEscape = event => {
      if (event.key === 'Escape' && !event.defaultPrevented) closeSheet();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [sheet, preview, closeSheet]);

  const tr = key => label(lang, key);
  const tools = [
    ['files', 'File', '☰'],
    ...Object.entries(toolIcons).map(([tool, icon]) => ['tools', tool, icon]),
    ['properties', 'Properties', '≡'],
    ['canvas', 'Canvas', '⚙'],
  ];

  return (
    <>
      <div className="nvphone-top" role="toolbar" aria-label={tr('Editor actions')}>
        <strong title={name}>{name}</strong>
        {!preview && <>
          <button type="button" aria-label={tr('Undo')} onClick={undo} disabled={!canUndo}>↶</button>
          <button type="button" aria-label={tr('Redo')} onClick={redo} disabled={!canRedo}>↷</button>
        </>}
        <button type="button" onClick={togglePreview}>{tr(preview ? 'Edit' : 'Preview')}</button>
      </div>
      {message !== 'Ready' && <div className="nvphone-status" role="status">{tr(message)}</div>}
      <button className="nvphone-fit" type="button" onClick={fit} aria-label={tr('Fit')}>{zoom}%</button>
      {!preview && (
        <div className="nvphone-dock" role="toolbar" aria-label={tr('Editing tools')}>
          {tools.map(([panel, tool, icon]) => {
            const isTool = panel === 'tools';
            const expanded = sheet === panel && (!isTool || activeTool === tool);
            return (
              <button
                type="button"
                key={tool}
                aria-expanded={expanded}
                className={expanded ? 'active' : undefined}
                onClick={() => {
                  if (expanded) closeSheet();
                  else if (isTool) chooseTool(tool);
                  else openSheet(panel);
                }}
              >
                <span aria-hidden="true">{icon}</span>
                {tr(tool)}
              </button>
            );
          })}
        </div>
      )}
      {sheet && !preview && (
        <button type="button" className="nvphone-scrim" tabIndex={-1}
          aria-label={tr('Close panel')} onClick={closeSheet}/>
      )}
    </>
  );
}
