interface WaveDividerProps {
  fillTop?: string;
  fillBottom?: string;
  flip?: boolean;
  className?: string;
  variant?: "gentle" | "organic" | "breath";
}

const WaveDivider = ({
  fillTop = "hsl(40, 33%, 97%)",
  fillBottom = "hsl(40, 33%, 97%)",
  flip = false,
  className = "",
  variant = "organic",
}: WaveDividerProps) => {
  const paths: Record<string, { top: string; bottom: string }> = {
    gentle: {
      top: "M0,0 L0,50 Q240,100 480,50 T960,60 T1440,50 L1440,0 Z",
      bottom: "M0,50 Q240,100 480,50 T960,60 T1440,50 L1440,120 L0,120 Z",
    },
    organic: {
      top: "M0,0 L0,40 C180,90 360,20 540,55 C720,90 900,30 1080,50 C1200,65 1320,35 1440,45 L1440,0 Z",
      bottom:
        "M0,40 C180,90 360,20 540,55 C720,90 900,30 1080,50 C1200,65 1320,35 1440,45 L1440,120 L0,120 Z",
    },
    breath: {
      top: "M0,0 L0,60 Q360,110 720,55 Q1080,0 1440,60 L1440,0 Z",
      bottom: "M0,60 Q360,110 720,55 Q1080,0 1440,60 L1440,120 L0,120 Z",
    },
  };

  const { top, bottom } = paths[variant];

  return (
    <div
      className={`relative w-full overflow-hidden leading-[0] ${flip ? "rotate-180" : ""} ${className}`}
      style={{ marginTop: "-1px", marginBottom: "-1px" }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="relative block w-full h-[60px] md:h-[100px]"
      >
        <path d={top} fill={fillTop} />
        <path d={bottom} fill={fillBottom} opacity="1" />
      </svg>
    </div>
  );
};

export default WaveDivider;
