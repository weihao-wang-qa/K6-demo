import {get} from '../utils/request.js';
import { BASE_URL } from '../config/env.js';

export function GetRating ( token ) {
    const path = '/api/ratings'
    return get(path,token);
}