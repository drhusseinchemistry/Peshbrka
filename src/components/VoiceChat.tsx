import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { socket } from '../services/socket';

interface VoiceChatProps {
  roomId: string;
  isInitiator: boolean;
}

export default function VoiceChat({ roomId, isInitiator }: VoiceChatProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });
    pcRef.current = pc;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', { target: roomId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = event.streams[0];
        setIsConnected(true);
      }
    };

    // Register listeners immediately
    socket.on('offer', async ({ offer }) => {
      if (pc.signalingState !== "stable") return; // Avoid glare? Or just proceed?
      // Simple glare handling: if I'm initiator and I get an offer, I might ignore it or handle it.
      // For this simple app, we assume strict roles (Host initiates).
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('answer', { target: roomId, answer });
    });

    socket.on('answer', async ({ answer }) => {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    });

    socket.on('ice-candidate', async ({ candidate }) => {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {
        console.error('Error adding received ice candidate', e);
      }
    });

    // Get media
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      localStreamRef.current = stream;
      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      if (isInitiator) {
        // Create offer only after adding tracks
        pc.createOffer().then((offer) => {
          pc.setLocalDescription(offer);
          socket.emit('offer', { target: roomId, offer });
        });
      }
    }).catch(err => console.error('Error accessing microphone:', err));

    return () => {
      socket.off('offer');
      socket.off('answer');
      socket.off('ice-candidate');
      pc.close();
      localStreamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, [roomId, isInitiator]);

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-black/50 p-2 rounded-full backdrop-blur-sm border border-white/20">
      <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} title={isConnected ? "Connected" : "Connecting..."}></div>
      <button 
        onClick={toggleMute} 
        className={`p-3 rounded-full transition-colors ${isMuted ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30'}`}
      >
        {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
      </button>
      <audio ref={remoteAudioRef} autoPlay />
    </div>
  );
}
