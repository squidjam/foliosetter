// Form.tsx

export interface FormDataProps {
		name?: string,
		description?: string,
		listTemplate?: boolean,
		detailTemplate?: boolean,
		printTemplate?: boolean,
		rssTemplate?: boolean,
		blockTemplate?: boolean,
		searchTemplate?: boolean,
		numberOfPublicationsToShow?: number,
		firstSortingField?: string,
		secondSortingField?: string,
		thirdSortingField?: string
}

export const Form = (data?: FormDataProps) => {
	const initialData = {
		name: '',
		description: '',
		listTemplate: false,
		detailTemplate: false,
		printTemplate: false,
		rssTemplate: false,
		blockTemplate: false,
		searchTemplate: false,
		numberOfPublicationsToShow: 10,
		firstSortingField: '',
		secondSortingField: '',
		thirdSortingField: ''
	}

	data = data || initialData;

	return (
		<form>
			<fieldset>
				<legend>Publication type</legend>
				<label>
					Name:
					<input type="text" name="name" value={data.name}/>
				</label>
				<label>
					Description:
					<input type="text" name="description" value={data.description}/>
				</label>
				<button type="button">Next</button>
				<button type="button">Cancel</button>
			</fieldset>
			<fieldset>
				<legend>Publication fields</legend>
				<table>
					<thead>
					<tr>
						<th colSpan={2}>Actions</th>
						<th>Name</th>
						<th>Title</th>
						<th>Description</th>
						<th>Type</th>
						<th>Title Field</th>
						<th>Mandatory</th>
						<th>Searchable</th>
						<th>MultiPage</th>
						<th>Field order</th>
					</tr>
					</thead>
					<tbody>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>title</td>
						<td>Title</td>
						<td>Title of the publication</td>
						<td>text</td>
						<td>yes</td>
						<td>yes</td>
						<td>yes</td>
						<td>yes</td>
						<td>
							<button type="button">Down</button>
						</td>
					</tr>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>teaser</td>
						<td>Teaser</td>
						<td>Text to show as preview</td>
						<td>text</td>
						<td>no</td>
						<td>yes</td>
						<td>yes</td>
						<td>yes</td>
						<td>
							<button type="button">Up</button>
							<button type="button">Down</button>
						</td>
					</tr>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>body</td>
						<td>Body</td>
						<td>Main content</td>
						<td>html</td>
						<td>no</td>
						<td>yes</td>
						<td>yes</td>
						<td>yes</td>
						<td>
							<button type="button">Up</button>
							<button type="button">Down</button>
						</td>
					</tr>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>author</td>
						<td>Author</td>
						<td>Author of the publication</td>
						<td>text</td>
						<td>no</td>
						<td>yes</td>
						<td>yes</td>
						<td>yes</td>
						<td>
							<button type="button">Up</button>
							<button type="button">Down</button>
						</td>
					</tr>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>date</td>
						<td>Date</td>
						<td>Date of the publication</td>
						<td>date</td>
						<td>no</td>
						<td>yes</td>
						<td>yes</td>
						<td>yes</td>
						<td>
							<button type="button">Up</button>
							<button type="button">Down</button>
						</td>
					</tr>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>notes</td>
						<td>Notes</td>
						<td>Notes about the publication</td>
						<td>text</td>
						<td>no</td>
						<td>no</td>
						<td>no</td>
						<td>no</td>
						<td>
							<button type="button">Up</button>
							<button type="button">Down</button>
						</td>
					</tr>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>image</td>
						<td>Image</td>
						<td>Image of the publication</td>
						<td>image</td>
						<td>no</td>
						<td>no</td>
						<td>no</td>
						<td>no</td>
						<td>
							<button type="button">Up</button>
							<button type="button">Down</button>
						</td>
					</tr>
					<tr>
						<td>
							<button type="button">Add</button>
						</td>
						<td>
							<button type="button">Delete</button>
						</td>
						<td>imageText</td>
						<td>Image Text</td>
						<td>Text to describe the image</td>
						<td>text</td>
						<td>no</td>
						<td>no</td>
						<td>no</td>
						<td>no</td>
						<td>
							<button type="button">Up</button>
						</td>
					</tr>
					</tbody>
					<tfoot>
					<tr>
						<td colSpan={11}>
							<button type="button">Next</button>
							<button type="button">Cancel</button>
						</td>
					</tr>
					</tfoot>
				</table>
			</fieldset>
			<fieldset>
				<legend>Create templates and setup sorting</legend>
				<div>
					<div>Template name
						<div>
							publicationName
						</div>
					</div>
					<div>Output template creation
						<label>
							<input type="checkbox" name="templateCreation" value="list" checked={data.listTemplate}/>
							List template
						</label>
						<label>
							<input type="checkbox" name="templateCreation" value="detail" checked={data.detailTemplate}/>
							Detail template
						</label>
						<label>
							<input type="checkbox" name="templateCreation" value="print" checked={data.printTemplate}/>
							Print template
						</label>
						<label>
							<input type="checkbox" name="templateCreation" value="rss" checked={data.rssTemplate}/>
							RSS template
						</label>
						<label>
							<input type="checkbox" name="templateCreation" value="block" checked={data.blockTemplate}/>
							Block template
						</label>
						<label>
							<input type="checkbox" name="templateCreation" value="search" checked={data.searchTemplate}/>
							Search template
						</label>
					</div>
					<div>List setup
						<label>
							Number of publications to show
							<input type="number" name="numberOfPublicationsToShow" value={data.numberOfPublicationsToShow}/>
						</label>
						<label>
							First sorting field
							<input type="text" name="firstSortingField" value={data.firstSortingField}/>
						</label>
						<label>
							Second sorting field
							<input type="text" name="secondSortingField" value={data.secondSortingField}/>
						</label>
						<label>
							Third sorting field
							<input type="text" name="thirdSortingField" value={data.thirdSortingField}/>
						</label>
						<div>
							<button type="button">Save</button>
							<button type="button">Cancel</button>
						</div>
					</div>
				</div>
			</fieldset>
		</form>
	)
}
