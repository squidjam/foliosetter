import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/categories/')({
    component: Index,
})

function Index() {
    return <div className="p-2">Hello from Categories!</div>
}