import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';

export interface SignatureCanvasHandle {
  getDataUrl: () => string;
  isEmpty: () => boolean;
  clear: () => void;
}

export const SignatureCanvas = React.forwardRef<
  SignatureCanvasHandle,
  { className?: string; disabled?: boolean }
>(({ className, disabled }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useImperativeHandle(ref, () => ({
    getDataUrl: () => canvasRef.current?.toDataURL('image/png') ?? '',
    isEmpty: () => {
      const canvas = canvasRef.current;
      if (!canvas) return true;
      const ctx = canvas.getContext('2d');
      if (!ctx) return true;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      return !data.some((v, i) => i % 4 === 3 && v > 0);
    },
    clear: () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(devicePixelRatio, devicePixelRatio);
  }, []);

  const pos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const touch = 'touches' in e ? e.touches[0] : (e as React.MouseEvent);
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    };
  };

  const start = (e: React.MouseEvent | React.TouchEvent) => {
    if (disabled) return;
    e.preventDefault();
    drawing.current = true;
    const ctx = canvasRef.current!.getContext('2d')!;
    const { x, y } = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const move = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing.current || disabled) return;
    e.preventDefault();
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#111827';
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stop = () => {
    drawing.current = false;
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <canvas
        ref={canvasRef}
        className={cn(
          'h-32 w-full touch-none rounded-md border bg-white',
          disabled ? 'cursor-not-allowed opacity-50' : 'cursor-crosshair',
        )}
        onMouseDown={start}
        onMouseMove={move}
        onMouseUp={stop}
        onMouseLeave={stop}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={stop}
      />
      {!disabled && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-end text-xs"
          onClick={() => canvasRef.current && canvasRef.current.getContext('2d')?.clearRect(
            0, 0, canvasRef.current.width, canvasRef.current.height,
          )}
        >
          Limpar
        </Button>
      )}
    </div>
  );
});

SignatureCanvas.displayName = 'SignatureCanvas';
