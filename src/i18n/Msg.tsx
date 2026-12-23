import { msgIn } from './course';
import { useLang } from './lang';

/** A dialog's result or error line in the learner's language. */
export function Msg({ t }: { t: string }) {
  return <>{msgIn(useLang(), t)}</>;
}
