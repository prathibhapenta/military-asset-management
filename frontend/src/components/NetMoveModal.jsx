import { X } from "lucide-react";



const NetMovementModal = ({
  open,
  onClose,
  data
}) => {

  if (!open) {
    return null;
  }

  return (
    <div className="modal-overlay">

      <div className="movement-modal">

        {/* Header */}

        <div className="modal-header">

          <div>
            <h2>Net Movement</h2>

            <p>
              {data?.base_name} - {data?.equipment_name}
            </p>
          </div>

          <button
            className="modal-close"
            onClick={onClose}
          >
            <X size={20} />
          </button>

        </div>


        {/* Body */}

        <div className="modal-body">

          <div className="movement-row purchases">
            <span>Purchases</span>

            <strong>
              +{data?.purchases || 0}
            </strong>
          </div>


          <div className="movement-row transfers-in">
            <span>Transfers In</span>

            <strong>
              +{data?.transfers_in || 0}
            </strong>
          </div>


          <div className="movement-row transfers-out">
            <span>Transfers Out</span>

            <strong>
              -{data?.transfers_out || 0}
            </strong>
          </div>


          <div className="movement-row assignments">
            <span>Assignments</span>

            <strong>
              -{data?.assignments || 0}
            </strong>
          </div>


          <div className="movement-row expenditures">
            <span>Expenditures</span>

            <strong>
              -{data?.expenditures || 0}
            </strong>
          </div>


          <div className="movement-total">

            <span>
              Net Movement
            </span>

            <strong>
              {data?.net_movement || 0}
            </strong>

          </div>

        </div>

      </div>

    </div>
  );
};

export default NetMovementModal;