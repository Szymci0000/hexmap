import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/shared/ui/menubar"

export function TopMenu() {



  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarItem onClick={() => { reset() }}>
              Reset
            </MenubarItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarGroup>
            <MenubarItem disabled>Import</MenubarItem>
            <MenubarItem disabled>Export</MenubarItem>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarItem>Undo</MenubarItem>
            <MenubarItem>Redo</MenubarItem>
          </MenubarGroup>
          <MenubarSeparator />
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>Settings</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel>Drag on map</MenubarLabel>
            <MenubarCheckboxItem disabled checked>Hexes</MenubarCheckboxItem>
            <MenubarCheckboxItem disabled checked>Tokens</MenubarCheckboxItem>
          </MenubarGroup>
          <MenubarSeparator />
        </MenubarContent>
      </MenubarMenu>

    </Menubar>
  )
}
function reset() {
  localStorage.removeItem('hexmap-items');
  location.reload();
}