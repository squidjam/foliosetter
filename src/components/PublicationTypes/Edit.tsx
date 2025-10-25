// Edit.tsx

import { Form, FormDataProps } from "./Form.tsx";

interface EditProps {
	publicationTypeId: string
	formData: FormDataProps
}

export const Edit = ({ publicationTypeId, formData }: EditProps) => {
	return (
		<div>
			<h1>Editing Publication ID: {publicationTypeId}</h1>
			<Form {...formData}/>
		</div>
	)
}
