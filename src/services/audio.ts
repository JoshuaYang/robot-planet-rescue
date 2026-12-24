import { Howl } from "howler";
import type { AudioChannel } from "../domain/model";

export function createAudioService(
  isEnabled: (channel: AudioChannel) => boolean,
) {
  const sounds = new Map<string, Howl>();
  return {
    play(channel: AudioChannel, source?: string) {
      if (!source || !isEnabled(channel)) return;
      let sound = sounds.get(source);
      if (!sound) {
        sound = new Howl({ src: [source], preload: false });
        sounds.set(source, sound);
      }
      sound.play();
    },
    dispose() {
      for (const sound of sounds.values()) sound.unload();
      sounds.clear();
    },
  };
}
