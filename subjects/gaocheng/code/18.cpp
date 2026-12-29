// 18　两数比大小，怎样用两次求三个数的最大值
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int larger(int x,int y){
    int z;
    if(x>y) z=x;
    else z=y;
    return z;
}
int best3(int a,int b,int c){
    int t=larger(a,b);
    return larger(t,c);
}
int main(){
    cout<<best3(4,9,6);
    return 0;
}
