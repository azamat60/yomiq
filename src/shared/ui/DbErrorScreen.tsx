import { useT } from '@/shared/i18n';
import { Button } from './Button';
import { Logo } from './SplashScreen';

export function DbErrorScreen({ reason }: { reason: string }) {
  const t = useT();

  return (
    <div role="alert" className="grid min-h-dvh place-items-center bg-bg px-6">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <Logo />
        <h1 className="text-[20px] font-semibold">{t.dbError.title}</h1>
        <p className="text-[15px] leading-snug text-muted">{t.dbError.hint}</p>
        <p className="w-full rounded-2xl bg-surface-2 px-4 py-3 text-[13px] break-words text-muted select-text">
          {reason}
        </p>
        <Button block onClick={() => location.reload()}>
          {t.dbError.retry}
        </Button>
      </div>
    </div>
  );
}
