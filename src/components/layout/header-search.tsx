import { SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';

/** UI only: search isn't implemented yet. */
export function HeaderSearch() {
  return (
    <>
      {/* Wide screens: a search field, as on Facebook. */}
      <InputGroup className="hidden w-60 rounded-full bg-muted lg:flex">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search Fakebuck"
          aria-label="Search Fakebuck"
        />
      </InputGroup>
      {/* Narrow screens: just the icon. */}
      <Button
        variant="secondary"
        size="icon-lg"
        className="size-10 rounded-full lg:hidden"
        aria-label="Search Fakebuck"
      >
        <SearchIcon className="size-5" />
      </Button>
    </>
  );
}
