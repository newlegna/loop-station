import { Plus } from 'lucide-react';
import Track from './Track';

function TrackList({
    tracks,
    onVolumeChange,
    onMuteToggle,
    onSoloToggle,
    onDelete
}) {
    return (
        <div className="panel" style={{ flex: 1, overflow: 'auto' }}>
            <div className="panel-header">
                <h3 className="panel-title">Tracks</h3>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {tracks.length} track{tracks.length !== 1 ? 's' : ''}
                </span>
            </div>

            <div className="flex flex-col gap-sm">
                {tracks.length === 0 ? (
                    <div
                        className="flex flex-col items-center justify-center gap-md"
                        style={{
                            padding: 'var(--space-2xl)',
                            color: 'var(--text-muted)',
                            textAlign: 'center'
                        }}
                    >
                        <div
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: 'var(--radius-full)',
                                background: 'var(--bg-tertiary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <Plus size={24} />
                        </div>
                        <div>
                            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                                No tracks yet
                            </p>
                            <p className="text-sm" style={{ marginTop: 'var(--space-xs)' }}>
                                Record audio, use the keyboard, drum pads, or generate with AI
                            </p>
                        </div>
                    </div>
                ) : (
                    tracks.map((track) => (
                        <Track
                            key={track.id}
                            track={track}
                            onVolumeChange={onVolumeChange}
                            onMuteToggle={onMuteToggle}
                            onSoloToggle={onSoloToggle}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export default TrackList;
