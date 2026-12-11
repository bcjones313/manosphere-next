type PortableVideoProps = {
  value: {
    sourceType?: "youtube" | "vimeo" | "direct";
    url?: string;
    title?: string;
    caption?: string;
  };
};

function getYouTubeId(url: string) {
  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "");
    }

    if (parsed.pathname.startsWith("/shorts/")) {
      return parsed.pathname.split("/shorts/")[1]?.split("/")[0];
    }

    if (parsed.pathname.startsWith("/embed/")) {
      return parsed.pathname.split("/embed/")[1]?.split("/")[0];
    }

    return parsed.searchParams.get("v");
  } catch {
    return null;
  }
}

function getVimeoId(url: string) {
  try {
    const parsed = new URL(url);

    return parsed.pathname
      .split("/")
      .filter(Boolean)
      .pop();
  } catch {
    return null;
  }
}

export function PortableVideo({ value }: PortableVideoProps) {
  if (!value?.url) {
    return null;
  }

  let videoContent = null;

  if (value.sourceType === "youtube") {
    const id = getYouTubeId(value.url);

    if (id) {
      videoContent = (
        <iframe
          src={`https://www.youtube.com/embed/${id}`}
          title={value.title || "YouTube video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
  }

  if (value.sourceType === "vimeo") {
    const id = getVimeoId(value.url);

    if (id) {
      videoContent = (
        <iframe
          src={`https://player.vimeo.com/video/${id}`}
          title={value.title || "Vimeo video"}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      );
    }
  }

  if (value.sourceType === "direct") {
    videoContent = (
      <video controls preload="metadata">
        <source src={value.url} />
        Your browser does not support video playback.
      </video>
    );
  }

  if (!videoContent) {
    return null;
  }

  return (
    <figure className="article-video">
      {videoContent}

      {value.caption && (
        <figcaption>{value.caption}</figcaption>
      )}
    </figure>
  );
}