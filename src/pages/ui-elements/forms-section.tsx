import { useState } from "react"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CharacterCounterTextarea,
  DatePicker,
  MultiSelect,
  Autocomplete,
  ImageUpload,
  FileUpload,
} from "@/components/forms"
import { ShowcaseBlock } from "./showcase-block"

const FRAMEWORK_OPTIONS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Svelte", value: "svelte" },
  { label: "Angular", value: "angular" },
  { label: "Solid", value: "solid" },
]

export function FormsSection() {
  const [multiSelected, setMultiSelected] = useState<string[]>(["react", "svelte"])
  const [autoValue, setAutoValue] = useState<string>("")
  const [bio, setBio] = useState("Building great products, one component at a time.")
  const [date, setDate] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [avatar, setAvatar] = useState<string | undefined>(undefined)

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ShowcaseBlock title="Text input" description="Standard, with icon, and disabled">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="demo-input">Full name</Label>
            <Input id="demo-input" placeholder="Jane Doe" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="demo-search">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="demo-search" placeholder="Search..." className="pl-9" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="demo-disabled">Disabled</Label>
            <Input id="demo-disabled" placeholder="Can't touch this" disabled />
          </div>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Textarea with character counter" description="Live count against a max length">
        <CharacterCounterTextarea
          maxLength={120}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
        />
      </ShowcaseBlock>

      <ShowcaseBlock title="Select" description="Single-choice dropdown">
        <Select defaultValue="active">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </ShowcaseBlock>

      <ShowcaseBlock title="Date picker" description="Native date input, themed to match">
        <DatePicker value={date} onChange={setDate} />
      </ShowcaseBlock>

      <ShowcaseBlock title="Multi-select" description="Tag-based multiple choice with search">
        <MultiSelect options={FRAMEWORK_OPTIONS} selected={multiSelected} onChange={setMultiSelected} />
      </ShowcaseBlock>

      <ShowcaseBlock title="Autocomplete" description="Searchable single-choice combobox">
        <Autocomplete options={FRAMEWORK_OPTIONS} value={autoValue} onChange={setAutoValue} placeholder="Choose a framework..." />
      </ShowcaseBlock>

      <ShowcaseBlock title="Switch" description="Binary on/off toggle">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="demo-switch-1" className="font-normal">Email notifications</Label>
            <Switch id="demo-switch-1" defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="demo-switch-2" className="font-normal">Marketing emails</Label>
            <Switch id="demo-switch-2" />
          </div>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Checkbox" description="Multi-choice selection">
        <div className="space-y-2.5">
          <label className="flex items-center gap-2.5">
            <Checkbox defaultChecked />
            <span className="text-sm font-normal">Send me product updates</span>
          </label>
          <label className="flex items-center gap-2.5">
            <Checkbox />
            <span className="text-sm font-normal">Subscribe to newsletter</span>
          </label>
          <label className="flex items-center gap-2.5">
            <Checkbox checked="indeterminate" />
            <span className="text-sm font-normal">Partially selected</span>
          </label>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Radio group" description="Single-choice from a set of options">
        <RadioGroup defaultValue="monthly">
          <label className="flex items-center gap-2.5">
            <RadioGroupItem value="monthly" id="r-monthly" />
            <span className="text-sm">Monthly billing</span>
          </label>
          <label className="flex items-center gap-2.5">
            <RadioGroupItem value="annual" id="r-annual" />
            <span className="text-sm">Annual billing (save 20%)</span>
          </label>
        </RadioGroup>
      </ShowcaseBlock>

      <ShowcaseBlock title="Image upload" description="Drag-and-drop with live preview">
        <ImageUpload value={avatar} onChange={setAvatar} />
      </ShowcaseBlock>

      <ShowcaseBlock title="File upload" description="Drag-and-drop with file list" className="lg:col-span-2">
        <FileUpload files={files} onChange={setFiles} />
      </ShowcaseBlock>

      <ShowcaseBlock title="Plain textarea" description="For longer free-text content" className="lg:col-span-2">
        <Textarea placeholder="Write something..." rows={3} />
      </ShowcaseBlock>
    </div>
  )
}
