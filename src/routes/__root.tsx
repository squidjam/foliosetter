import {createRootRoute, Link, Outlet} from '@tanstack/react-router'
import {Suspense} from "react";
import {TanstackDevTools} from "../utils/TanstackDevTools.tsx";

export const Route = createRootRoute({
    component: () => (
        <>
            <div className="p-2 flex gap-2">
                <Link to="/" className="[&.active]:font-bold">
                    Home
                </Link>{' '}
                <Link to="/fieldTypes" className="[&.active]:font-bold">
                    Field Types
                </Link>{' '}
                <Link to="/publicationTypes" className="[&.active]:font-bold">
                    Publication Types
                </Link>{' '}
                <Link to="/categories" className="[&.active]:font-bold">
                    Categories
                </Link>{' '}
                <Link to="/tags" className="[&.active]:font-bold">
                    Tags
                </Link>{' '}
                <Link to="/about" className="[&.active]:font-bold">
                    About
                </Link>
            </div>
            <hr/>
            <Outlet/>
            <Suspense>
                <TanstackDevTools initialIsOpen={false}/>
            </Suspense>
        </>
    ),
})