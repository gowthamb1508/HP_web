import { Howl } from 'howler'

class AudioManager {
  private music: Howl | null = null
  private sfx: { [key: string]: Howl } = {}
  private musicVolume: number = 0.5
  private sfxVolume: number = 0.7
  private muted: boolean = false

  constructor() {
    this.sfx.click = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'] })
    this.sfx.victory = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'] })
    this.sfx.defeat = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/253/253-preview.mp3'] })
    this.sfx.unlock = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3'] })
    this.sfx.score = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'] })

    // Background music is intentionally disabled until the app has an approved soundtrack.
  }

  setMusicVolume(vol: number) {
    this.musicVolume = vol
    if (this.music) {
      this.music.volume(this.muted ? 0 : vol)
      if (vol === 0) this.stopMusic()
    }
  }

  setSfxVolume(vol: number) {
    this.sfxVolume = vol
    Object.values(this.sfx).forEach(sound => sound.volume(this.muted ? 0 : vol))
  }

  setMuted(muted: boolean) {
    this.muted = muted

    if (this.music) {
      this.music.volume(muted ? 0 : this.musicVolume)
      if (muted) this.stopMusic()
    }

    Object.values(this.sfx).forEach(sound => {
      sound.volume(muted ? 0 : this.sfxVolume)
      if (muted) sound.stop()
    })
  }

  playMusic() {
    this.stopMusic()
  }

  stopMusic() {
    if (this.music) this.music.stop()
  }

  playSfx(name: string) {
    if (!this.muted && this.sfx[name]) {
      this.sfx[name].play()
    }
  }
}

export const audioManager = new AudioManager()
