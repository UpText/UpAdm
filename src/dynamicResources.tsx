import {
  List,
  Datagrid,
  Edit,
  Create,
  Show,
  SimpleForm,
  SimpleShowLayout,
  TopToolbar,
  ShowButton,
  EditButton,
  DeleteButton,
  Pagination,
  Toolbar,
  SaveButton,
  TextInput,
  ListButton,
} from "react-admin";
import { FieldConfig, ResourceSchema } from "./types";
import { renderField, renderInput } from "./renderers";
import { iconMap } from "./componentMap";

const filterFields = (fields: FieldConfig[], view: string) =>
  fields.filter((f) => f.view.includes(view as any));

export const buildViews = (resource: ResourceSchema) => {
  const hasRowButtons = false;
  const listFields = filterFields(resource.fields, "list");
  const formFields = filterFields(resource.fields, "edit");
  const createFields = filterFields(resource.fields, "create");
  const showFields = filterFields(resource.fields, "show");
  const hasEdit = resource.options?.hasEdit ? true : false;
  const hasDelete = resource.options?.hasDelete ? true : false;
  const hasCreate = resource.options?.hasCreate ? true : false;
  const hasPagination = resource.options?.hasPagination ? true : false;
  const hasSearch = resource.options?.hasSearch ? true : false;
  const filter = [<TextInput label="Search" source="search" alwaysOn />];
  const hasSort = resource.options?.hasSort ? true : false;

  function ListView() {
    return (
      <List
        filters={hasSearch && filter}
        pagination={hasPagination && <Pagination />}
      >
        <h1>{resource.recordRepresentation}</h1>
        {/* <p>{JSON.stringify(resource)}</p> */}
        <Datagrid bulkActionButtons={false} 
          {...(!hasSort ? { sort: false } : {})}
        >
          {listFields.map(renderField)}
          {hasRowButtons && <ShowButton />}
          {hasRowButtons && hasEdit && <EditButton />}
          {hasRowButtons && hasDelete && <DeleteButton />}
        </Datagrid>
      </List>
    );
  }

  const EditToolbar = () => {
    return (
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <SaveButton />
        {hasDelete && <DeleteButton />}
      </Toolbar>
    );
  };

  const ActionsToolbar = ({ showEdit }: { showEdit: boolean }) => (
    <TopToolbar>
      <ListButton />
      {showEdit && <EditButton />}
    </TopToolbar>
  );

  const EditView = () => (
    <Edit>
      <SimpleForm toolbar={<EditToolbar />} spacing={1}>
        {formFields.map(renderInput)}
      </SimpleForm>
    </Edit>
  );

  const CreateView = () => (
    <Create>
      <SimpleForm>{createFields.map(renderInput)}</SimpleForm>
    </Create>
  );

  const ShowView = () => (
    <Show actions={<ActionsToolbar showEdit={hasEdit} />}>
      <SimpleShowLayout>{showFields.map(renderField)}</SimpleShowLayout>
    </Show>
  );

  return {
    icon: resource.ui?.icon, // ? iconMap[resource.ui.icon] : undefined,
    list: ListView(),
    edit: EditView(),
    create: hasCreate ? CreateView() : null,
    show: ShowView,
  };
};
function notify(msg: any, arg1: { type: string }) {
  throw new Error("Function not implemented.");
}
