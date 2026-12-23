import { Link } from 'react-router-dom';
export default function NotFound() { return <div className="py-16"><h1 className="text-3xl font-bold">We couldn’t find that page</h1><p className="mb-6 mt-3">The address may be mistyped, or the lesson may have moved.</p><Link to="/learn" className="btn btn-primary">Browse all modules</Link></div>; }
