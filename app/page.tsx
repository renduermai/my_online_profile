import {readSnapshot,navigation} from '../lib/snapshot';
import {Portfolio} from './portfolio';
export function generateMetadata(){const data=readSnapshot();return {other:{'profile-release':data.id||''}};}
export default function Home(){const data=readSnapshot();return <Portfolio data={data} nav={navigation(data)} kind="home"/>;}
