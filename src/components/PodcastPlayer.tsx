export function PodcastPlayer({ src }: { src: string }) {
  return <audio controls src={src} style={{ width: '100%' }} />
}
