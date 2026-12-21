from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Return structured error responses across all API endpoints."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    if isinstance(response.data, dict):
        if "detail" in response.data and len(response.data) == 1:
            message = str(response.data["detail"])
            errors = {}
        else:
            message = "Validation failed. Please review the highlighted fields."
            errors = response.data
    elif isinstance(response.data, list):
        message = str(response.data[0]) if response.data else "Request failed."
        errors = {"non_field_errors": response.data}
    else:
        message = str(response.data)
        errors = {}

    response.data = {
        "error": True,
        "message": message,
        "errors": errors,
        "status_code": response.status_code,
    }
    return response
