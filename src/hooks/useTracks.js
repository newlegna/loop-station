import { useState, useCallback, useRef } from 'react';
import * as Tone from 'tone';

export function useTracks() {
    const [tracks, setTracks] = useState([]);
    const playersRef = useRef({});
    const trackIdCounter = useRef(0);

    const addTrack = useCallback((audioBuffer, name = 'New Track', source = 'recording') => {
        const id = `track-${trackIdCounter.current++}`;

        // Create a Tone.js player for this track
        const player = new Tone.Player(audioBuffer).toDestination();
        player.loop = true;
        playersRef.current[id] = player;

        const newTrack = {
            id,
            name,
            source, // 'recording', 'ai', 'keyboard', 'drums'
            volume: 0,
            pan: 0,
            muted: false,
            solo: false,
            audioBuffer,
            duration: audioBuffer.duration
        };

        setTracks(prev => [...prev, newTrack]);
        return id;
    }, []);

    const removeTrack = useCallback((trackId) => {
        // Dispose of the player
        if (playersRef.current[trackId]) {
            playersRef.current[trackId].dispose();
            delete playersRef.current[trackId];
        }

        setTracks(prev => prev.filter(t => t.id !== trackId));
    }, []);

    const updateTrack = useCallback((trackId, updates) => {
        setTracks(prev => prev.map(track => {
            if (track.id !== trackId) return track;
            return { ...track, ...updates };
        }));

        // Apply audio changes
        const player = playersRef.current[trackId];
        if (player) {
            if (updates.volume !== undefined) {
                player.volume.value = updates.volume;
            }
            if (updates.muted !== undefined) {
                player.mute = updates.muted;
            }
        }
    }, []);

    const setTrackVolume = useCallback((trackId, volume) => {
        updateTrack(trackId, { volume });
    }, [updateTrack]);

    const setTrackPan = useCallback((trackId, pan) => {
        updateTrack(trackId, { pan });
        // Note: Would need a Panner node for actual pan control
    }, [updateTrack]);

    const toggleMute = useCallback((trackId) => {
        setTracks(prev => {
            const track = prev.find(t => t.id === trackId);
            if (track) {
                const newMuted = !track.muted;
                if (playersRef.current[trackId]) {
                    playersRef.current[trackId].mute = newMuted;
                }
                return prev.map(t => t.id === trackId ? { ...t, muted: newMuted } : t);
            }
            return prev;
        });
    }, []);

    const toggleSolo = useCallback((trackId) => {
        setTracks(prev => {
            const track = prev.find(t => t.id === trackId);
            if (!track) return prev;

            const newSolo = !track.solo;
            const updatedTracks = prev.map(t =>
                t.id === trackId ? { ...t, solo: newSolo } : t
            );

            // Handle solo logic - mute non-soloed tracks when any track is soloed
            const hasSoloedTrack = updatedTracks.some(t => t.solo);
            updatedTracks.forEach(t => {
                const player = playersRef.current[t.id];
                if (player) {
                    if (hasSoloedTrack) {
                        player.mute = !t.solo;
                    } else {
                        player.mute = t.muted;
                    }
                }
            });

            return updatedTracks;
        });
    }, []);

    const playAllTracks = useCallback(() => {
        Object.values(playersRef.current).forEach(player => {
            if (player.loaded) {
                player.start(0);
            }
        });
    }, []);

    const stopAllTracks = useCallback(() => {
        Object.values(playersRef.current).forEach(player => {
            player.stop();
        });
    }, []);

    const getPlayer = useCallback((trackId) => {
        return playersRef.current[trackId];
    }, []);

    // Cleanup
    const disposeAll = useCallback(() => {
        Object.values(playersRef.current).forEach(player => {
            player.dispose();
        });
        playersRef.current = {};
        setTracks([]);
    }, []);

    return {
        tracks,
        addTrack,
        removeTrack,
        updateTrack,
        setTrackVolume,
        setTrackPan,
        toggleMute,
        toggleSolo,
        playAllTracks,
        stopAllTracks,
        getPlayer,
        disposeAll
    };
}

export default useTracks;
