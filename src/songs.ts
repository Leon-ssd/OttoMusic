/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  coverUrl: string;
  audioUrl: string;
}

export const songDataset: Song[] = [
  {
    id: "1",
    title: "Echoes of Retro",
    artist: "SoundHelix Project",
    album: "Synthetic Dreams",
    duration: "6:12",
    coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: "2",
    title: "Midnight Drive",
    artist: "Future Synth",
    album: "Vapor Trails",
    duration: "7:05",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: "3",
    title: "Crystalline Waters",
    artist: "Ambient Waves",
    album: "Liquid Serenity",
    duration: "5:44",
    coverUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    id: "4",
    title: "Stardust Journey",
    artist: "Cosmic Explorer",
    album: "Nebula Odyssey",
    duration: "5:02",
    coverUrl: "https://images.unsplash.com/photo-1464802686167-b939a6910659?w=800&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  }
];
