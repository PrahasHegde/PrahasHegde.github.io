import type { Demo } from '../data/content';
import { mailtoAbout } from '../lib/ui';

/** What to do first in an app, or how to get in. */
export const TryThis = ({ d }: { d: Demo }) => (d.signIn
  ? <><b>Private workspace:</b> <a href={mailtoAbout(`Access to ${d.title}`)}>email me for access</a>, then {d.tryThis}.</>
  : <><b>Try this:</b> {d.tryThis}.</>);
