import { Btn, Screen } from '../ui/parts';
import { go } from '../ui/router';

/** Shown for a link to something that has been deleted. */
export const Missing = () => <Screen title="Not here" foot={<Btn fill onClick={() => go('home', true)}>Go to Home</Btn>}><h1 className="t-title c-heat gap-t">This isn’t here any more.</h1><p className="t-body lead">It may have been deleted. Nothing else was affected.</p></Screen>;
