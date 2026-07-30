import { Howl } from 'howler'

class AudioManager {
  private music: Howl | null = null
  private sfx: { [key: string]: Howl } = {}
  private musicVolume: number = 0.5

  constructor() {
    this.sfx.click = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'] })
    this.sfx.victory = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'] })
    this.sfx.defeat = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/253/253-preview.mp3'] })
    this.sfx.unlock = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3'] })
    this.sfx.score = new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'] })

    this.music = new Howl({
      src: ['https://assets.mixkit.co/active_storage/sfx/123/123-preview.mp3'],
      loop: true,
      volume: this.musicVolume
    })
  }

  setMusicVolume(vol: number) {
    this.musicVolume = vol
    if (this.music) this.music.volume(vol)
  }

  setSfxVolume(vol: number) {
    Object.values(this.sfx).forEach(sound => sound.volume(vol))
  }

  playMusic() {
    if (this.music && !this.music.playing()) {
      this.music.play()
    }
  }

  stopMusic() {
    if (this.music) this.music.stop()
  }

  playSfx(name: string) {
    if (this.sfx[name]) {
      this.sfx[name].play()
    }
  }
}

export const audioManager = new AudioManager()
