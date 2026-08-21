import { useEffect, useState, forwardRef, useImperativeHandle } from "react";
import { getCaptchaCode } from "@/api/authApi";
import styles from "./CaptchaImage.module.scss";

interface CaptchaImageProps {
  width?: number;
  height?: number;
}

export interface CaptchaImageHandle {
  refresh: () => void;
}

const CodeCanvas = ({
  code,
  width,
  height,
}: {
  code: string;
  width: number;
  height: number;
}) => {
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!code || !canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.font = "1rem serif";
    ctx.fillStyle = "White";
    ctx.fillText(code, width / 4, height - 20);
  }, [code, width, height, canvasEl]);

  return <canvas ref={setCanvasEl} width={width} height={height} />;
};

const CaptchaImage = forwardRef<CaptchaImageHandle, CaptchaImageProps>(
  ({ width = 90, height = 40 }, ref) => {
    const [code, setCode] = useState("");

    const generateCode = async () => {
      const res = await getCaptchaCode();
      if (res.data.success) {
        setCode(res.data.results);
      } else {
        setCode("");
      }
    };

    useImperativeHandle(ref, () => ({
      refresh: generateCode,
    }));

    useEffect(() => {
      void generateCode();
    }, []);

    return (
      <div className={styles.container} onClick={() => void generateCode()}>
        <div className={styles.code}>
          <CodeCanvas code={code} width={width} height={height} />
        </div>
      </div>
    );
  },
);

CaptchaImage.displayName = "CaptchaImage";

export default CaptchaImage;
