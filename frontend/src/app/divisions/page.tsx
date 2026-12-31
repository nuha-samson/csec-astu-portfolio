import { Navigate } from 'react-router';
/** There is no page that only lists the divisions. Old links go to the list on the home page. */
export default function AllDivisions() { return <Navigate to="/#divisions" replace />; }
