import { useAudioPlayer } from "expo-audio";
import { useCallback } from "react";

const fartSource = require("@/assets/sounds/fart_toot.mp3");
const cluckSource = require("@/assets/sounds/chicken_kakaa.mp3");
const rebirthSource = require("@/assets/sounds/rebirth_chime.mp3");

export function useGameSounds() {
  const fartPlayer = useAudioPlayer(fartSource);
  const cluckPlayer = useAudioPlayer(cluckSource);
  const rebirthPlayer = useAudioPlayer(rebirthSource);

  const playTap = useCallback(() => {
    try {
      fartPlayer.seekTo(0);
      fartPlayer.play();
      cluckPlayer.seekTo(0);
      cluckPlayer.play();
    } catch {
      // Ignore playback errors (e.g. rapid taps interrupting load)
    }
  }, [fartPlayer, cluckPlayer]);

  const playRebirth = useCallback(() => {
    try {
      rebirthPlayer.seekTo(0);
      rebirthPlayer.play();
    } catch {
      // Ignore playback errors
    }
  }, [rebirthPlayer]);

  return { playTap, playRebirth };
}
