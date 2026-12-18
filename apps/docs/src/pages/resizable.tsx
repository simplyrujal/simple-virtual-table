import { useMemo } from "react";
import {
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "simple-virtual-table-react";
import { Callout } from "../components/callout";
import { CodeBlock } from "../components/code-block";
import { DemoFrame, Preview } from "../components/demo-frame";
import { PageHeader } from "../components/page-header";
import { StatusBadge } from "../components/status-badge";
import { makeUsers } from "../lib/demo-data";

const REACT_CODE = `<Table totalData={rows.length} height={600} rowHeight={45} resizable>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200} minWidth={120}>Name</Th>
    <Th width={250} maxWidth={400}>Email</Th>
    <Th width={120}>Status</Th>
  </Thead>
  <Tbody>{/* ... */}</Tbody>
</Table>`;

const SVELTE_CODE = `<Table totalData={rows.length} height={600} rowHeight={45} resizable>
  <Thead>
    <Th width={100}>ID</Th>
    <Th width={200} minWidth={120}>Name</Th>
    <Th width={250} maxWidth={400}>Email</Th>
    <Th width={120}>Status</Th>
  </Thead>
  <Tbody>{/* ... */}</Tbody>
</Table>`;

const ResizableDemo = () => {
  const users = useMemo(() => makeUsers(12), []);

  return (
    <DemoFrame title="Resizable columns" description="Drag a header edge, or focus a handle and use ← / →">
      <Preview>
        <Table totalData={users.length} height={360} rowHeight={44} resizable>
          <Thead>
            <Th width={80}>ID</Th>
            <Th width={180} minWidth={110}>Name</Th>
            <Th width={260} minWidth={160} maxWidth={380}>Email</Th>
            <Th width={80} minWidth={60}>Age</Th>
            <Th width={110}>Status</Th>
            <Th width={130}>Location</Th>
          </Thead>
          <Tbody>
            {(startIndex, endIndex) =>
              users.slice(startIndex, endIndex).map((user, i) => (
                <Tr key={user.id} rowIndex={startIndex + i}>
                  <Td>{user.id}</Td>
                  <Td>{user.name}</Td>
                  <Td>{user.email}</Td>
                  <Td>{user.age}</Td>
                  <Td>
                    <StatusBadge status={user.status} />
                  </Td>
                  <Td>{user.location}</Td>
                </Tr>
              ))
            }
          </Tbody>
        </Table>
        <p className="preview-hint">
          Try dragging Email to its max width, or tab to a separator handle and
          press Shift + Arrow keys for larger steps.
        </p>
      </Preview>
    </DemoFrame>
  );
};

const Resizable = () => (
  <>
    <PageHeader
      eyebrow="Guide"
      title="Resizable columns"
      lead="Set resizable on Table to let users drag column edges in the header. Widths stay in sync between header and body cells through shared prefix-sum offsets."
    />

    <div className="prose">
      <h2>Enable it</h2>
      <p>
        Add the boolean <code>resizable</code> prop to <code>Table</code>. A
        drag handle appears on the right edge of every column except the last.
      </p>
    </div>

    <section className="section">
      <CodeBlock code={REACT_CODE} filename="React" />
      <div style={{ height: 14 }} />
      <CodeBlock code={SVELTE_CODE} filename="Svelte" />
    </section>

    <section className="section">
      <h2 className="section-title">Live example</h2>
      <ResizableDemo />
    </section>

    <div className="prose section">
      <h2>Behavior</h2>
      <ul>
        <li>
          <strong>Header and body stay aligned.</strong> Dragging updates the
          column's width; <code>Th</code> and <code>Td</code> compute their
          widths from prefix sums on the next render.
        </li>
        <li>
          <strong>Bounds.</strong> Widths clamp to <code>minWidth</code>{" "}
          (default <code>50</code>) and <code>maxWidth</code> (unset by
          default).
        </li>
        <li>
          <strong>Pointer events.</strong> Mouse, touch, and pen all use Pointer
          Events; <code>touch-action: none</code> keeps the drag from scrolling
          the page.
        </li>
        <li>
          <strong>Resizes survive re-renders.</strong> <code>Thead</code> only
          re-applies declared <code>width</code> props when those values
          actually change, so re-rendering your component does not reset a
          user's drag.
        </li>
        <li>
          <strong>No persistence.</strong> Widths are component state. Persist
          them yourself by reading the dragged width in your own state if you
          need them to survive a reload.
        </li>
      </ul>

      <h2>Keyboard and accessibility</h2>
      <p>
        Each handle is focusable and exposes{" "}
        <code>role="separator"</code>, <code>aria-orientation="vertical"</code>,{" "}
        <code>aria-valuenow</code>, <code>aria-valuemin</code>, and{" "}
        <code>aria-valuemax</code>.
      </p>
      <ul>
        <li>
          <span className="kbd">ArrowLeft</span> /{" "}
          <span className="kbd">ArrowRight</span> — adjust by 10 px.
        </li>
        <li>
          Hold <span className="kbd">Shift</span> while pressing an arrow key —
          adjust by 25 px.
        </li>
      </ul>

      <Callout variant="info">
        <strong>Two-level feature.</strong> The handle lives on <code>Th</code>,
        so a header cell with <code>colSpan &gt; 1</code> does not get a resize
        handle. The last column column never has a handle because there is no
        next column to push.
      </Callout>

      <h2>How widths are registered</h2>
      <ul>
        <li>
          <code>Th</code> declares a <code>width</code> (default{" "}
          <code>100</code>) and optional <code>colSpan</code>.
        </li>
        <li>
          A <code>width</code> with <code>colSpan</code> is split evenly across
          the spanned columns, so every underlying column gets a width.
        </li>
        <li>
          <code>Td</code> inherits the width of the columns it covers; you do
          not pass widths to body cells.
        </li>
      </ul>
    </div>
  </>
);

export default Resizable;
