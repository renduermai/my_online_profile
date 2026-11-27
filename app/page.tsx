import {readSnapshot,navigation,pageData} from '../lib/snapshot';
import {Portfolio} from './portfolio';
export default function Home(){const data=readSnapshot();return <Portfolio data={pageData(data,"home")} nav={navigation(data)} kind="home"/>;}
