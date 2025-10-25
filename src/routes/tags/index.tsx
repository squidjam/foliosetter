import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/tags/')({
    component: Index,
})

function Index() {
    return <div className="p-2">Hello from Tags!</div>
}