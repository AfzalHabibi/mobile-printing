export interface InventoryItem {
  id: string;
  item_id: string;
  item: {
    name: string;
    main_image?: string;
  };
  unit_id: string;
  unit: {
    name: string;
  };
  quantity: number;
}

export interface SerialNumber {
  id: string;
  tracking_number: string;
  short_tracking_number: string;
  item?: {
    name: string;
    tracking_number_size_cm?: number; // <-- add this property
  };
}

export interface SerialNumberLog {
  event_type: string;
  event_date: string;
  notes?: string;
}

export interface SerialNumberDetail {
  tracking_number: string;
  item: {
    name: string;
    main_image?: string;
  };
  unit: {
    name: string;
  };
  created_at: string;
  last_print_date?: string;
  serial_number_logs: SerialNumberLog[];
}