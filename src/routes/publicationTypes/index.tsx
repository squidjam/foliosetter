import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/publicationTypes/')({
    component: Index,
})

function Index() {
    return (
        <div>
            <h1>Publication types</h1>
            <table>
                <thead>
                  <tr>
                      <th>actions</th>
                      <th>id</th>
                      <th>title</th>
                      <th>date</th>
                      <th>edit actions</th>
                  </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            <button>add</button>
                            <button>delete</button>
                        </td>
                        <td>1</td>
                        <td>blog</td>
                        <td>01-01-2025</td>
                        <td>
                            <button>edit</button>
                            <button>add</button>
                            <button>list</button>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <button>add</button>
                            <button>delete</button>
                        </td>
                        <td>2</td>
                        <td>videos</td>
                        <td>01-01-2025</td>
                        <td>
                            <button>edit</button>
                            <button>add</button>
                            <button>list</button>
                        </td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr>
                        <th colSpan={5}>
                            <button>Add publication type</button>
                        </th>
                    </tr>
                </tfoot>
            </table>
        </div>
    )
}