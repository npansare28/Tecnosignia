from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def health_check(request):
    """Return a basic health status payload to confirm the API is running."""
    return Response(
        {
            'status': 'success',
            'message': 'Inventory Management API is running',
            'application': 'Inventory & Stock Management',
            'version': '1.0',
        },
        status=status.HTTP_200_OK,
    )
