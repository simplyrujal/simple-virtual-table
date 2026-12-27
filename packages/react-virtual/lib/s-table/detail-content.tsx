import React, { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import type { DetailLoader } from "./detail-loader";
import type { DetailStatus, RowDetail, RowKey } from "./types";

interface IProps<T> {
  detail: RowDetail<T>;
  row: T;
  index: number;
  id: RowKey;
  /** False while the panel slides shut. */
  isOpen: boolean;
  loader: DetailLoader;
}

const DefaultStatus = ({ status, retry }: DetailStatus) =>
  status === "loading" ? (
    <span role="status">Loading…</span>
  ) : (
    <span role="alert">
      Could not load this.{" "}
      <button type="button" onClick={retry}>
        Try again
      </button>
    </span>
  );

const LoadedContent = <T,>({ detail, row, index, id, isOpen, loader }: IProps<T>) => {
  const getEntry = () => loader.get(id);
  const entry = useSyncExternalStore(loader.subscribe, getEntry, getEntry);
  const load = () => detail.load?.(row);
  const open = useEffectEvent(() => loader.open(id, load));
  useEffect(() => {
    if (isOpen) open();
  }, [id, isOpen]);

  if (entry?.status === "ready") return detail.render(row, index, entry.data);
  const state: DetailStatus = {
    status: entry?.status ?? "loading",
    error: entry?.error,
    retry: () => loader.retry(id, load),
  };
  return detail.renderStatus ? detail.renderStatus(state) : <DefaultStatus {...state} />;
};

const DetailContent = <T,>(props: IProps<T>) =>
  props.detail.load
    ? <LoadedContent {...props} />
    : props.detail.render(props.row, props.index, undefined);

export default DetailContent;
